import { cleanupMedia } from "../lib/media-cleanup";
import { mongoClient } from "../lib/db";
cleanupMedia(process.argv.includes("--apply"))
  .then((result) => console.log(result))
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (process.env.MONGODB_URI) await mongoClient().close();
  });
