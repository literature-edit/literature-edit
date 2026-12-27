import { after, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { validatePageUpdate } from "@/lib/page-validation";
import type { SitePage } from "@/data/site";
import { cookies } from "next/headers";
import getClient from "@/lib/mongodb";
import { verifySessionToken } from "@/lib/auth";

async function checkAuth() {
  const cookieStore = await cookies();
  const session = cookieStore.get("session")?.value;
  if (!session) return false;
  return !!verifySessionToken(session);
}

import { pages as staticPages } from "@/data/site";

export async function GET(request: Request) {
  try {
    const isAuth = await checkAuth();
    if (!isAuth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const slug = searchParams.get("slug");

    const client = await getClient();
    const db = client.db("literature-edit");
    const pagesCollection = db.collection("pages");

    if (slug) {
      const page = await pagesCollection.findOne({ slug });
      const staticMatch = staticPages.find((p) => p.slug === slug);
      if (!page && !staticMatch) {
        return NextResponse.json({ error: "Page not found" }, { status: 404 });
      }
      if (page) {
        const rest: Record<string, unknown> = { ...page };
        delete rest._id;
        return NextResponse.json({ ...staticMatch, ...rest });
      }
      return NextResponse.json(staticMatch);
    }

    const dbPages = await pagesCollection.find({}).toArray();
    const dbPagesMap = new Map(dbPages.map((p) => [p.slug, p]));

    const combinedPages = staticPages.map((sp) => {
      const dbP = dbPagesMap.get(sp.slug);
      if (dbP) {
        const rest: Record<string, unknown> = { ...dbP };
        delete rest._id;
        return { ...sp, ...rest };
      }
      return sp;
    });

    for (const dbP of dbPages) {
      if (!staticPages.some((sp) => sp.slug === dbP.slug)) {
        const rest: Record<string, unknown> = { ...dbP };
        delete rest._id;
        combinedPages.push(rest as unknown as SitePage);
      }
    }

    return NextResponse.json(combinedPages);
  } catch (error: unknown) {
    console.error("GET Pages Error:", error);
    return NextResponse.json({ error: "Unable to load pages" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const isAuth = await checkAuth();
    if (!isAuth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let validated;
    try {
      validated = validatePageUpdate(await request.json());
    } catch (error) {
      return NextResponse.json({ error: error instanceof Error ? error.message : "Invalid page content" }, { status: 400 });
    }
    const { slug, update: updateDoc } = validated;

    const client = await getClient();
    const db = client.db("literature-edit");
    const pagesCollection = db.collection("pages");

    const result = await pagesCollection.updateOne(
      { slug },
      { $set: updateDoc },
      { upsert: true }
    );

    // Lists, metadata and the shared Home footer can depend on any edited page.
    revalidatePath("/", "layout");
    // A visitor's page that began rendering before this save can be cached just after
    // the line above, keeping old content for minutes. Clear again once it is done.
    // Clear page by page: Next ignores a repeat of the same call within one request.
    after(async () => {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      for (const page of staticPages) revalidatePath(page.slug === "home" ? "/" : `/${page.slug}`);
    });
    return NextResponse.json({ success: true, result });
  } catch (error: unknown) {
    console.error("PUT Page Error:", error);
    return NextResponse.json({ error: "Unable to save page" }, { status: 500 });
  }
}
