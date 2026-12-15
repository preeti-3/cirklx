import { z } from "zod";

export const galleryCategories = ["Graphics", "Product", "Branding"] as const;
export const reelCategories = [
  "School Reels",
  "Wedding Reels",
  "Office Reels",
  "Institution Reels",
  "College Reels",
] as const;
export const mediaSchema = z.object({
  url: z
    .string()
    .max(2048)
    .refine(
      (value) =>
        (value.startsWith("/") && !value.startsWith("//")) ||
        /^https:\/\/res\.cloudinary\.com\//.test(value),
      "Choose an uploaded media file.",
    ),
  publicId: z.string().max(240),
  resourceType: z.enum(["image", "video"]),
});
export const contentSchema = z
  .object({
    kind: z.enum(["reel", "gallery"]),
    title: z.string().trim().min(1, "Title is required.").max(160),
    description: z.string().trim().max(2000).default(""),
    keywords: z.string().trim().max(500).default(""),
    alt: z.string().trim().max(300).default(""),
    category: z.string().trim().max(80),
    handle: z.string().trim().max(80).default(""),
    instagramUrl: z
      .string()
      .max(300)
      .default("")
      .refine(
        (value) =>
          !value ||
          /^https:\/\/(www\.)?instagram\.com\/[A-Za-z0-9_.\/-]*$/.test(value),
        "Enter an HTTPS Instagram profile URL.",
      ),
    followers: z.string().trim().max(80).default(""),
    order: z.number().int().min(0).max(100000),
    featured: z.boolean(),
    published: z.boolean(),
    media: mediaSchema,
    thumbnail: mediaSchema.nullable().default(null),
  })
  .superRefine((value, ctx) => {
    const add = (path: string, message: string) =>
      ctx.addIssue({ code: "custom", path: [path], message });
    if (value.kind === "reel") {
      if (!value.category)
        add("category", "Enter a reel category.");
      if (value.media.resourceType !== "video") add("media", "Upload a video.");
      if (!value.thumbnail || value.thumbnail.resourceType !== "image")
        add("thumbnail", "Upload a thumbnail.");
      if (!value.handle) add("handle", "Instagram handle is required.");
      if (!value.instagramUrl)
        add("instagramUrl", "Instagram profile URL is required.");
    } else {
      if (!(galleryCategories as readonly string[]).includes(value.category))
        add("category", "Choose a gallery category.");
      if (value.media.resourceType !== "image")
        add("media", "Upload an image.");
      if (!value.alt) add("alt", "Describe the image for accessibility.");
      if (value.thumbnail)
        add("thumbnail", "Gallery items do not need a separate thumbnail.");
    }
  });
export type Media = z.infer<typeof mediaSchema>;
export type ContentInput = z.infer<typeof contentSchema>;
export type ContentItem = ContentInput & {
  id: string;
  createdAt: string;
  updatedAt: string;
};
