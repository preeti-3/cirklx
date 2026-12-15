import { blogPosts } from "./blog";
import { legacyReviews } from "./reviews";
import { editorialSchema } from "./editorial-schema";
import type { EditorialInput } from "./editorial-schema";

export function legacyEditorial(): (EditorialInput & { legacyKey: string })[] {
  return [
    ...blogPosts.map((post, order) => ({
      ...editorialSchema.parse({
        kind: "blog",
        title: post.title,
        description: post.description,
        order,
        published: true,
        media: { url: post.image, publicId: "", resourceType: "image" },
        slug: post.slug,
        category: post.category,
        date: post.published || "",
        sections: post.sections,
        takeaway: post.takeaway,
      }),
      legacyKey: `blog-${post.slug}`,
    })),
    ...legacyReviews.map((review, order) => ({
      ...editorialSchema.parse({
        kind: "review",
        title: review.name,
        description: review.quote,
        followers: review.followers,
        videoCaption: review.videoCaption,
        rating: review.rating,
        order,
        published: true,
        media: { url: review.avatar, publicId: "", resourceType: "image" },
        thumbnail: review.poster
          ? { url: review.poster, publicId: "", resourceType: "image" }
          : null,
        video: review.video
          ? { url: review.video, publicId: "", resourceType: "video" }
          : null,
      }),
      legacyKey: review.id,
    })),
  ];
}
