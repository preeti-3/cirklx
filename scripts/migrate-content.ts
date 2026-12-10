import { createHash } from "node:crypto";
import { access } from "node:fs/promises";
import path from "node:path";
import { ObjectId } from "mongodb";
import { legacyContent } from "../lib/legacy-content";
import { assets, assetKey, contents } from "../lib/content-store";
import { mongoClient } from "../lib/db";
import { mediaCloud } from "../lib/cloudinary";
import type { Media } from "../lib/content-schema";

const apply = process.argv.includes("--apply");
const upload = process.argv.includes("--upload-media");
async function migrateMedia(media: Media): Promise<Media> {
  if (!upload || media.publicId || !media.url.startsWith("/")) return media;
  const root = path.resolve("public");
  const source = path.resolve(root, `.${media.url}`);
  if (!source.startsWith(root + path.sep))
    throw new Error("Invalid local media path.");
  await access(source);
  const publicId = `cirklx/migration-${createHash("sha256").update(media.url).digest("hex").slice(0, 32)}`;
  const _id = `${media.resourceType}:${publicId}`;
  const previous = await assets().findOne({ _id });
  if (previous?.state === "ready" && previous.url)
    return { ...media, publicId, url: previous.url };
  if (previous?.state === "deleting")
    throw new Error("Migration asset is being cleaned up. Retry later.");
  await assets().updateOne(
    { _id, state: { $ne: "deleting" } },
    {
      $set: { touchedAt: new Date() },
      $setOnInsert: {
        state: "pending",
        resourceType: media.resourceType,
        createdAt: new Date(),
      },
    },
    { upsert: true },
  );
  const uploaded = await mediaCloud().uploader.upload(source, {
    public_id: publicId,
    resource_type: media.resourceType,
    overwrite: false,
  });
  await assets().updateOne(
    { _id, state: { $ne: "deleting" } },
    {
      $set: { state: "ready", url: uploaded.secure_url, touchedAt: new Date() },
    },
  );
  return { ...media, publicId, url: uploaded.secure_url };
}
async function main() {
  const seeds = legacyContent();
  if (!apply) {
    console.log(
      `Dry run: import ${seeds.length} legacy items${upload ? " and upload their local media" : " using existing local file paths"}. No services were modified. Re-run with --apply to proceed.`,
    );
    return;
  }
  await contents().createIndex(
    { legacyKey: 1 },
    {
      unique: true,
      partialFilterExpression: { legacyKey: { $type: "string" } },
    },
  );
  await contents().createIndex({
    kind: 1,
    published: 1,
    category: 1,
    order: 1,
  });
  for (const seed of seeds) {
    const previous = await contents().findOne({ legacyKey: seed.legacyKey });
    if (previous && !upload) continue;
    const source = previous || seed;
    const media = await migrateMedia(source.media);
    const thumbnail = source.thumbnail
      ? await migrateMedia(source.thumbnail)
      : null;
    await mongoClient().withSession((session) =>
      session.withTransaction(async () => {
        for (const item of [media, thumbnail])
          if (item?.publicId) {
            const claimed = await assets().updateOne(
              { _id: assetKey(item), state: "ready" },
              { $set: { touchedAt: new Date() } },
              { session },
            );
            if (!claimed.matchedCount)
              throw new Error("Migration media expired. Retry the migration.");
          }
        if (previous) {
          // Update only the original media fields. Never overwrite concurrent client edits.
          await contents().updateOne(
            { _id: previous._id, updatedAt: previous.updatedAt },
            { $set: { media, thumbnail, updatedAt: new Date() } },
            { session },
          );
        } else {
          const now = new Date();
          await contents().updateOne(
            { legacyKey: seed.legacyKey },
            {
              $setOnInsert: {
                ...seed,
                media,
                thumbnail,
                _id: new ObjectId(),
                createdAt: now,
                updatedAt: now,
              },
            },
            { upsert: true, session },
          );
        }
      }),
    );
    console.log(`Processed ${seed.legacyKey}`);
  }
  console.log(
    "Migration complete. Local files were preserved. Restart or redeploy the site to clear any previously cached content.",
  );
}
main()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (process.env.MONGODB_URI) await mongoClient().close();
  });
