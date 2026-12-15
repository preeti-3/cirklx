import { assets, contents } from "./content-store";
import { mongoClient } from "./db";
import { mediaCloud } from "./cloudinary";
import { editorial } from "./editorial-store";

// The grace period exceeds Cloudinary's signature validity and gives interrupted edits time to finish.
export async function cleanupMedia(apply = false) {
  const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const candidates = await assets()
    .find({ touchedAt: { $lt: cutoff } })
    .limit(1000)
    .toArray();
  let eligible = 0;
  let removed = 0;
  for (const asset of candidates) {
    const publicId = asset._id.slice(asset.resourceType.length + 1);
    const references = {
      $or: [
        {
          "media.publicId": publicId,
          "media.resourceType": asset.resourceType,
        },
        {
          "thumbnail.publicId": publicId,
          "thumbnail.resourceType": asset.resourceType,
        },
        { "video.publicId": publicId, "video.resourceType": asset.resourceType },
      ],
    };
    if (await contents().countDocuments(references) || await editorial().countDocuments(references)) continue;
    eligible++;
    if (!apply) continue;
    const claimed = await mongoClient().withSession((session) =>
      session.withTransaction(async () => {
        // Writers also update this asset document, so concurrent attachment conflicts and retries safely.
        const locked = await assets().updateOne(
          { _id: asset._id, touchedAt: { $lt: cutoff } },
          { $set: { state: "deleting" } },
          { session },
        );
        if (!locked.matchedCount) return false;
        if (await contents().countDocuments(references, { session }) || await editorial().countDocuments(references, { session })) {
          await assets().updateOne(
            { _id: asset._id },
            { $set: { state: asset.state } },
            { session },
          );
          return false;
        }
        return true;
      }),
    );
    if (!claimed) continue;
    const result = await mediaCloud().uploader.destroy(publicId, {
      resource_type: asset.resourceType,
      invalidate: true,
    });
    if (!["ok", "not found"].includes(result.result))
      throw new Error(
        `Cloudinary did not delete asset ${asset._id}. Run cleanup again.`,
      );
    await assets().deleteOne({ _id: asset._id, state: "deleting" });
    removed++;
  }
  return { eligible, removed, dryRun: !apply };
}
