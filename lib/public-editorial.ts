import "server-only";
import { unstable_cache } from "next/cache";
import { editorial } from "./editorial-store";
import { legacyEditorial } from "./legacy-editorial";
import type { BlogPost } from "./blog";
import type { Review } from "./reviews";

const publishedEditorial = unstable_cache(
  async (kind: "blog" | "review") => {
    if (!process.env.MONGODB_URI)
      return legacyEditorial().filter((item) => item.kind === kind);
    return editorial()
      .find({ kind, published: true })
      .sort({ order: 1, _id: 1 })
      .toArray();
  },
  ["published-editorial"],
  { revalidate: 300, tags: ["editorial"] },
);

export async function publishedBlogs(): Promise<BlogPost[]> {
  const items = await publishedEditorial("blog");
  return items.map((item) => ({
    slug: item.slug,
    title: item.title,
    description: item.description,
    image: item.media.url,
    category: item.category,
    sections: item.sections,
    takeaway: item.takeaway,
    published: item.date || undefined,
    date: item.date
      ? new Intl.DateTimeFormat("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          timeZone: "UTC",
        }).format(new Date(item.date))
      : undefined,
  }));
}
export async function publishedReviews(): Promise<Review[]> {
  const items = await publishedEditorial("review");
  return items.map((item) => ({
    id: "_id" in item ? String(item._id) : item.legacyKey,
    name: item.title,
    followers: item.followers,
    avatar: item.media.url,
    poster: item.thumbnail?.url,
    video: item.video?.url,
    quote: item.description,
    videoCaption: item.videoCaption,
    rating: item.rating,
  }));
}
