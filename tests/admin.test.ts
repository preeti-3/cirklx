import { test } from "node:test";
import assert from "node:assert/strict";
import { contentSchema } from "../lib/content-schema";
import { legacyContent } from "../lib/legacy-content";
import { legacyEditorial } from "../lib/legacy-editorial";
import { editorialSchema } from "../lib/editorial-schema";
import { matchesReel, contentSearch } from "../lib/reel-search";

test("existing blogs and reviews have valid editable data", () => {
  const items = legacyEditorial();
  assert.equal(items.filter((item) => item.kind === "blog").length, 6);
  assert.equal(items.filter((item) => item.kind === "review").length, 3);
  assert.equal(new Set(items.map((item) => item.legacyKey)).size, items.length);
  for (const item of items)
    assert.ok(editorialSchema.safeParse(item).success, item.legacyKey);
});

test("blogs reject invalid URLs, impossible dates, empty bodies, and incorrect cover media", () => {
  const blog = legacyEditorial().find((item) => item.kind === "blog")!;
  for (const patch of [
    { slug: "../admin" },
    { slug: "Invalid Slug" },
    { date: "2026-02-30" },
    { sections: [] },
    { media: { ...blog.media, resourceType: "video" } },
  ]) {
    assert.equal(
      editorialSchema.safeParse({ ...blog, ...patch }).success,
      false,
    );
  }
});

test("reviews require a quote, valid rating, and poster when a video is attached", () => {
  const review = legacyEditorial().find((item) => item.kind === "review")!;
  for (const patch of [
    { description: " " },
    { rating: 0 },
    { rating: 6 },
    { thumbnail: null },
  ]) {
    assert.equal(
      editorialSchema.safeParse({ ...review, ...patch }).success,
      false,
    );
  }
  assert.ok(
    editorialSchema.safeParse({ ...review, video: null, thumbnail: null })
      .success,
  );
});

test("reel keywords match categories, account names, and descriptions with literal, case-insensitive words", () => {
  assert.ok(matchesReel(" school   REELS ", "School Reels", "Campus tour"));
  assert.ok(matchesReel("institution reels", "Institution Reels"));
  assert.ok(matchesReel("campus school", "School Reels", "campus tour"));
  assert.equal(matchesReel("wedding reels", "School Reels"), false);
  assert.equal(matchesReel(".*", "School Reels"), false);
  assert.deepEqual(contentSearch(".*")[0].$or[0], {
    title: { $regex: "\\.\\*", $options: "i" },
  });
});

test("all legacy content migrates with valid categories, accessibility text, and reel links", () => {
  const items = legacyContent();
  assert.equal(items.length, 45);
  assert.equal(new Set(items.map((item) => item.legacyKey)).size, items.length);
  for (const item of items)
    assert.equal(contentSchema.safeParse(item).success, true, item.legacyKey);
});
test("reels accept custom categories and searchable keywords while rejecting blank or oversized categories", () => {
  const reel = legacyContent().find((item) => item.kind === "reel")!;
  for (const category of ["Tech Reels", "Restaurant Reels"]) {
    const parsed = contentSchema.parse({ ...reel, category: ` ${category} `, keywords: "tech, restaurant, food" });
    assert.equal(parsed.category, category);
    assert.ok(matchesReel("restaurant", parsed.keywords));
    assert.ok(matchesReel(category, parsed.category));
  }
  for (const category of ["", "   ", "a".repeat(81)]) {
    assert.equal(contentSchema.safeParse({ ...reel, category }).success, false);
  }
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
