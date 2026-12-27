import type { Metadata } from "next";
import { getPageData } from "./db-pages";

export async function getPageMetadata(slug: string): Promise<Metadata> {
  const page = await getPageData(slug);
  if (!page) return { title: "Literature Edit" };
  return { title: `${page.label} | Literature Edit`, description: page.intro };
}
