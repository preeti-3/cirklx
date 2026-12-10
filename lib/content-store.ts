import { ObjectId, type ClientSession } from "mongodb";
import { database, mongoClient } from "./db";
import type { ContentInput, ContentItem, Media } from "./content-schema";
export class ContentConflictError extends Error {}

export type ContentDocument = ContentInput & {
  _id: ObjectId;
  createdAt: Date;
  updatedAt: Date;
  legacyKey?: string;
};
export type AssetDocument = {
  _id: string;
  resourceType: "image" | "video";
  state: "pending" | "ready" | "deleting";
  url?: string;
  createdAt: Date;
  touchedAt: Date;
};
export function contents() {
  return database().collection<ContentDocument>("content");
}
export function assets() {
  return database().collection<AssetDocument>("mediaAssets");
}
export function serializeContent(doc: ContentDocument): ContentItem {
  const { _id, createdAt, updatedAt, legacyKey: _legacyKey, ...fields } = doc;
  void _legacyKey;
  return {
    ...fields,
    id: _id.toHexString(),
    createdAt: createdAt.toISOString(),
    updatedAt: updatedAt.toISOString(),
  };
}
export function assetKey(media: Media) {
  return `${media.resourceType}:${media.publicId}`;
}
async function claimMedia(media: Media, session: ClientSession) {
  if (!media.publicId)
    throw new ContentConflictError(
      "Local media may only be imported by the migration script.",
    );
  const result = await assets().updateOne(
    { _id: assetKey(media), state: "ready", url: media.url },
    { $set: { touchedAt: new Date() } },
    { session },
  );
  if (!result.matchedCount)
    throw new ContentConflictError("Media is unavailable. Upload it again.");
}
export async function saveContent(input: ContentInput, id?: string) {
  return mongoClient().withSession((session) =>
    session.withTransaction(async () => {
      const old = id
        ? await contents().findOne({ _id: new ObjectId(id) }, { session })
        : null;
      if (id && !old)
        throw new ContentConflictError("Content no longer exists.");
      for (const media of [input.media, input.thumbnail].filter(
        (m): m is Media => !!m,
      )) {
        const existing = [old?.media, old?.thumbnail].some(
          (m) =>
            m?.url === media.url &&
            m.publicId === media.publicId &&
            m.resourceType === media.resourceType,
        );
        if (media.publicId) await claimMedia(media, session);
        else if (!existing)
          throw new ContentConflictError("Choose an uploaded file.");
      }
      for (const media of [old?.media, old?.thumbnail]) {
        if (
          media?.publicId &&
          ![input.media, input.thumbnail].some(
            (next) => next && assetKey(next) === assetKey(media),
          )
        ) {
          await assets().updateOne(
            { _id: assetKey(media) },
            { $set: { touchedAt: new Date() } },
            { session },
          );
        }
      }
      const now = new Date();
      const _id = old?._id || new ObjectId();
      await contents().updateOne(
        { _id },
        {
          $set: { ...input, updatedAt: now },
          $setOnInsert: { createdAt: now },
        },
        { upsert: true, session },
      );
      return _id.toHexString();
    }),
  );
}

export async function deleteContent(id: string) {
  await mongoClient().withSession((session) =>
    session.withTransaction(async () => {
      const item = await contents().findOne(
        { _id: new ObjectId(id) },
        { session },
      );
      if (!item) return;
      for (const media of [item.media, item.thumbnail])
        if (media?.publicId) {
          await assets().updateOne(
            { _id: assetKey(media) },
            { $set: { touchedAt: new Date() } },
            { session },
          );
        }
      await contents().deleteOne({ _id: item._id }, { session });
    }),
  );
}
