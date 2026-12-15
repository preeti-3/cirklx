import { ObjectId } from "mongodb";
import { legacyEditorial } from "../lib/legacy-editorial";
import { editorial, editorialIndexes } from "../lib/editorial-store";
import { mongoClient } from "../lib/db";
async function main() {
  const seeds = legacyEditorial();
  if (!process.argv.includes("--apply")) {
    console.log(
      `Dry run: import ${seeds.length} existing blogs and reviews. Re-run with --apply to proceed.`,
    );
    return;
  }
  await editorialIndexes();
  let inserted = 0;
  for (const seed of seeds) {
    const now = new Date();
    // A manually created blog with the same URL takes precedence over the legacy copy.
    if (
      seed.kind === "blog" &&
      (await editorial().findOne({ slug: seed.slug, kind: "blog" }))
    )
      continue;
    const result = await editorial().updateOne(
      { legacyKey: seed.legacyKey },
      {
        $setOnInsert: {
          ...seed,
          _id: new ObjectId(),
          createdAt: now,
          updatedAt: now,
        },
      },
      { upsert: true },
    );
    inserted += result.upsertedCount;
  }
  const docs = await editorial().find({}).toArray();
  console.log(
    JSON.stringify({
      inserted,
      blogs: docs.filter((d) => d.kind === "blog").length,
      reviews: docs.filter((d) => d.kind === "review").length,
    }),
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
