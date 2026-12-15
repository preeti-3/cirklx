import { graphics, products, branding } from "./content";
import { homeReels, instagramProfiles } from "./legacy-reels";
import type { ContentInput } from "./content-schema";
const reelCategories: Record<number, string> = {
  1: "School Reels",
  2: "School Reels",
  3: "Institution Reels",
  4: "College Reels",
  5: "Office Reels",
  6: "Wedding Reels",
  7: "Office Reels",
  8: "Wedding Reels",
  9: "College Reels",
  10: "Institution Reels",
};
export function legacyContent(): (ContentInput & { legacyKey: string })[] {
  const base = {
    description: "",
    keywords: "",
    alt: "",
    handle: "",
    instagramUrl: "",
    followers: "",
    featured: true,
    published: true,
  };
  return [
    ...homeReels.map((reel, index) => ({
      ...base,
      legacyKey: `reel-${reel.id}`,
      kind: "reel" as const,
      title: `${reel.handle} featured reel ${reel.id}`,
      category: reelCategories[reel.id],
      handle: reel.handle,
      instagramUrl: instagramProfiles[reel.handle],
      followers: reel.followers,
      order: index,
      media: { url: reel.video, publicId: "", resourceType: "video" as const },
      thumbnail: {
        url: reel.poster,
        publicId: "",
        resourceType: "image" as const,
      },
    })),
    ...[
      ["Graphics", graphics],
      ["Product", products],
      ["Branding", branding],
    ].flatMap(([category, files]) =>
      (files as string[]).map((url, index) => ({
        ...base,
        legacyKey: `${category}-${index}`,
        kind: "gallery" as const,
        title: `${category} project ${index + 1}`,
        alt: `CirklX ${String(category).toLowerCase()} project ${index + 1}`,
        category: String(category),
        order: index,
        media: { url, publicId: "", resourceType: "image" as const },
        thumbnail: null,
      })),
    ),
  ];
}
