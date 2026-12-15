import { z } from "zod";
import { mediaSchema } from "./content-schema";

const image = mediaSchema.refine(
  (m) => m.resourceType === "image",
  "Choose an image.",
);
export const editorialSchema = z
  .object({
    kind: z.enum(["blog", "review"]),
    title: z.string().trim().min(1).max(160),
    description: z.string().trim().max(2000).default(""),
    order: z.number().int().min(0).max(100000),
    published: z.boolean(),
    media: image,
    thumbnail: image.nullable().default(null),
    video: mediaSchema
      .refine((m) => m.resourceType === "video", "Choose a video.")
      .nullable()
      .default(null),
    slug: z.string().trim().max(160).default(""),
    category: z.string().trim().max(80).default(""),
    date: z.string().max(10).default(""),
    sections: z
      .array(
        z.object({
          heading: z.string().trim().min(1).max(200),
          paragraphs: z
            .array(z.string().trim().min(1).max(10000))
            .min(1)
            .max(30),
          bullets: z
            .array(z.string().trim().min(1).max(2000))
            .max(30)
            .optional(),
        }),
      )
      .max(50)
      .default([]),
    takeaway: z.string().trim().max(2000).default(""),
    followers: z.string().trim().max(80).default(""),
    videoCaption: z.string().trim().max(600).default(""),
    rating: z.number().int().min(1).max(5).default(5),
  })
  .superRefine((value, ctx) => {
    const issue = (path: string, message: string) =>
      ctx.addIssue({ code: "custom", path: [path], message });
    if (value.kind === "blog") {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value.slug))
        issue("slug", "Use lowercase words separated by hyphens.");
      if (!value.description) issue("description", "Add a summary.");
      if (!value.category) issue("category", "Add a category.");
      if (
        value.date &&
        (!/^\d{4}-\d{2}-\d{2}$/.test(value.date) ||
          !Number.isFinite(Date.parse(value.date)) ||
          new Date(value.date).toISOString().slice(0, 10) !== value.date)
      )
        issue("date", "Choose a valid publication date.");
      if (!value.sections.length)
        issue("sections", "Add at least one article section.");
      if (value.video || value.thumbnail)
        issue("media", "Blog posts only use a cover image.");
    } else {
      if (!value.description) issue("description", "Add the review text.");
      if (value.video && !value.thumbnail)
        issue("thumbnail", "Add a poster for the review video.");
    }
  });
export type EditorialInput = z.infer<typeof editorialSchema>;
export type EditorialItem = EditorialInput & {
  id: string;
  createdAt: string;
  updatedAt: string;
};
