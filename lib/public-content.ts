import "server-only";
import { unstable_cache } from "next/cache";
import { contents, serializeContent } from "./content-store";
import { legacyContent } from "./legacy-content";
import type { ContentItem } from "./content-schema";
export const publishedContent = unstable_cache(
  async (
    kind: "reel" | "gallery",
    category?: string,
    featured = false,
  ): Promise<ContentItem[]> => {
    if (!process.env.MONGODB_URI)
      return legacyContent()
        .filter(
          (item) =>
            item.kind === kind &&
            (!category || item.category === category) &&
            (!featured || item.featured),
        )
        .map(({ legacyKey, ...item }) => ({
          ...item,
          id: legacyKey,
          createdAt: "",
          updatedAt: "",
        }));
    const items = await contents()
      .find({
        kind,
        published: true,
        ...(category ? { category } : {}),
        ...(featured ? { featured: true } : {}),
      })
      .sort({ order: 1, _id: 1 })
      .toArray();
    return items.map(serializeContent);
  },
  ["published-content"],
  { revalidate: 300, tags: ["portfolio"] },
);
