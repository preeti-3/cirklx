import type { MetadataRoute } from "next";
import { publishedBlogs } from "@/lib/public-editorial";
import { siteUrl } from "@/lib/seo";

// Read published articles at request time; builds do not require a database.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const routes = ["/", "/about", "/service", "/events", "/work", "/contact", "/blog", "/privacy", "/terms"];
  const posts = await publishedBlogs();
  return [
    ...routes.map((path) => ({ url: new URL(path, siteUrl).href })),
    ...posts.map((post) => ({ url: new URL(`/blog/${post.slug}`, siteUrl).href })),
  ];
}
