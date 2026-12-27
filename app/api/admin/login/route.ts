import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import getClient from "@/lib/mongodb";
import { verifyPassword, createPasswordHash, createSessionToken } from "@/lib/auth";
import { loginLimiter } from "@/lib/login-limit";
import { seedDatabase } from "@/lib/seed";

export async function POST(request: Request) {
  try {
    let body;
    try { body = await request.json(); } catch {
      return NextResponse.json({ error: "Invalid login request" }, { status: 400 });
    }
    const { username, password } = body || {};
    if (typeof username !== "string" || !username.trim() || username.length > 100 || typeof password !== "string" || !password || password.length > 1024) {
      return NextResponse.json({ error: "Username and password are required" }, { status: 400 });
    }
    // Bootstrap credentials must be explicitly provided through the environment.
    if (process.env.ADMIN_USERNAME && process.env.ADMIN_PASSWORD) await seedDatabase();

    if (!process.env.MONGODB_URI) {
      return NextResponse.json(
        { error: "MONGODB_URI environment variable is missing on server" },
        { status: 500 }
      );
    }

    const client = await getClient();
    const db = client.db("literature-edit");

    const limiter = loginLimiter(db, request, username.trim());
    if (await limiter.blocked()) {
      return NextResponse.json({ error: "Too many failed sign-in attempts. Please try again in 15 minutes." }, { status: 429 });
    }

    const admin = await db.collection("admins").findOne({ username: username.trim() });
    if (!admin || !verifyPassword(password, admin.password)) {
      await limiter.fail();
      return NextResponse.json({ error: "Invalid username or password" }, { status: 401 });
    }
    await limiter.clear();

    if (!admin.password.startsWith("scrypt:")) {
      await db.collection("admins").updateOne({ _id: admin._id }, { $set: { password: createPasswordHash(password) } });
    }
    const token = createSessionToken({
      userId: admin._id.toString(),
      username: admin.username,
    });

    const cookieStore = await cookies();
    cookieStore.set("session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24, // 24 hours
    });

    return NextResponse.json({ success: true, username: admin.username });
  } catch (error: unknown) {
    console.error("Login API Error:", error);
    return NextResponse.json(
      { error: "Unable to sign in. Please try again." },
      { status: 500 }
    );
  }
}
