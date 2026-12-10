import { test } from "node:test";
import assert from "node:assert/strict";
import { contentSchema } from "../lib/content-schema";
import { legacyContent } from "../lib/legacy-content";

test("all legacy content migrates with valid categories, accessibility text, and reel links", () => {
  const items = legacyContent();
  assert.equal(items.length, 45);
  assert.equal(new Set(items.map((item) => item.legacyKey)).size, items.length);
  for (const item of items)
    assert.equal(contentSchema.safeParse(item).success, true, item.legacyKey);
});
test("rejects unsafe URLs, wrong media types, and incomplete published reels", () => {
  const reel = legacyContent()[0];
  assert.equal(
    contentSchema.safeParse({ ...reel, instagramUrl: "javascript:alert(1)" })
      .success,
    false,
  );
  assert.equal(
    contentSchema.safeParse({
      ...reel,
      instagramUrl: "https://instagram.com.evil.test/user",
    }).success,
    false,
  );
  assert.equal(
    contentSchema.safeParse({ ...reel, thumbnail: null, published: true })
      .success,
    false,
  );
  assert.equal(
    contentSchema.safeParse({
      ...reel,
      media: { ...reel.media, resourceType: "image" },
    }).success,
    false,
  );
  assert.equal(
    contentSchema.safeParse({
      ...reel,
      media: { ...reel.media, url: "https://evil.test/file.mp4" },
    }).success,
    false,
  );
  assert.equal(contentSchema.safeParse({ ...reel, order: -1 }).success, false);
});
test("gallery images require alt text and a supported category", () => {
  const gallery = legacyContent().find((item) => item.kind === "gallery")!;
  assert.equal(
    contentSchema.safeParse({ ...gallery, alt: " " }).success,
    false,
  );
  assert.equal(
    contentSchema.safeParse({ ...gallery, category: "Unknown" }).success,
    false,
  );
  assert.equal(
    contentSchema.safeParse({ ...gallery, thumbnail: gallery.media }).success,
    false,
  );
});
