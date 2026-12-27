import { detectImageType, MAX_IMAGE_SIZE } from "@/lib/image-validation";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { v2 as cloudinary } from "cloudinary";
import { verifySessionToken } from "@/lib/auth";

// Configure Cloudinary from env variables
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

async function checkAuth() {
  const cookieStore = await cookies();
  const session = cookieStore.get("session")?.value;
  if (!session) return false;
  return !!verifySessionToken(session);
}

export async function POST(request: Request) {
  try {
    const isAuth = await checkAuth();
    if (!isAuth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (file.size === 0 || file.size > MAX_IMAGE_SIZE) {
      return NextResponse.json({ error: "Choose an image smaller than 5 MB" }, { status: 400 });
    }
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const imageType = detectImageType(buffer);
    if (!imageType) {
      return NextResponse.json({ error: "Choose a valid PNG, JPEG, GIF or WebP image" }, { status: 400 });
    }

    // Convert the buffer to base64 to upload to Cloudinary
    const base64Data = buffer.toString("base64");
    const dataURI = `data:${imageType};base64,${base64Data}`;

    console.log("Uploading file to Cloudinary...");
    const uploadResult = await cloudinary.uploader.upload(dataURI, {
      folder: "literature-edit",
    });

    return NextResponse.json({
      success: true,
      url: uploadResult.secure_url,
      publicId: uploadResult.public_id,
    });
  } catch (error: unknown) {
    console.error("Cloudinary Upload API Error:", error);
    return NextResponse.json(
      { error: "Failed to upload image. Please try again." },
      { status: 500 }
    );
  }
}
