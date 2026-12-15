import { ObjectId } from "mongodb";
import { database, mongoClient } from "./db";
import { assets, assetKey, ContentConflictError } from "./content-store";
import type { EditorialInput, EditorialItem } from "./editorial-schema";

export type EditorialDocument = EditorialInput & {
  _id: ObjectId;
  createdAt: Date;
  updatedAt: Date;
  legacyKey?: string;
};
export const editorial = () =>
  database().collection<EditorialDocument>("editorial");
export function serializeEditorial(doc: EditorialDocument): EditorialItem {
  const { _id, createdAt, updatedAt, legacyKey, ...fields } = doc;
  void legacyKey;
  return {
    ...fields,
    id: _id.toHexString(),
    createdAt: createdAt.toISOString(),
    updatedAt: updatedAt.toISOString(),
  };
}
export async function editorialIndexes() {
  await editorial().createIndex(
    { slug: 1 },
    { unique: true, partialFilterExpression: { kind: "blog" } },
  );
  await editorial().createIndex(
    { legacyKey: 1 },
    {
      unique: true,
      partialFilterExpression: { legacyKey: { $type: "string" } },
    },
  );
  await editorial().createIndex({ kind: 1, published: 1, order: 1 });
}
export async function saveEditorial(input: EditorialInput, id?: string) {
  await editorialIndexes();
  return mongoClient().withSession((session) =>
    session.withTransaction(async () => {
      const old = id
        ? await editorial().findOne(
            { _id: new ObjectId(id), kind: input.kind },
            { session },
          )
        : null;
      if (id && !old)
        throw new ContentConflictError("This item no longer exists.");
      for (const media of [input.media, input.thumbnail, input.video]) {
        if (!media) continue;
        if (media.publicId) {
          const claimed = await assets().updateOne(
            { _id: assetKey(media), state: "ready", url: media.url },
            { $set: { touchedAt: new Date() } },
            { session },
          );
          if (!claimed.matchedCount)
            throw new ContentConflictError(
              "Media is unavailable. Upload it again.",
            );
        } else if (
          ![old?.media, old?.thumbnail, old?.video].some(
            (m) =>
              m?.url === media.url &&
              m.publicId === media.publicId &&
              m.resourceType === media.resourceType,
          )
        ) {
          throw new ContentConflictError("Choose an uploaded file.");
        }
      }
      for (const media of [old?.media, old?.thumbnail, old?.video]) {
        if (media?.publicId)
          await assets().updateOne(
            { _id: assetKey(media) },
            { $set: { touchedAt: new Date() } },
            { session },
          );
      }
      const now = new Date();
      const _id = old?._id ?? new ObjectId();
      await editorial().updateOne(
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
export async function deleteEditorial(id: string) {
  await mongoClient().withSession((session) =>
    session.withTransaction(async () => {
      const old = await editorial().findOne(
        { _id: new ObjectId(id) },
        { session },
      );
      if (!old) return;
      for (const media of [old.media, old.thumbnail, old.video])
        if (media?.publicId) {
          await assets().updateOne(
            { _id: assetKey(media) },
            { $set: { touchedAt: new Date() } },
            { session },
          );
        }
      await editorial().deleteOne({ _id: old._id }, { session });
    }),
  );
}
