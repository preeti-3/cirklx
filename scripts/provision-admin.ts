import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { createAuth } from "../lib/auth";
import { database, mongoClient } from "../lib/db";

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || password.length < 12)
    throw new Error(
      "Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 12 characters) in your local environment.",
    );
  const adminList = database().collection("admins");
  await adminList.createIndex({ userId: 1 }, { unique: true });
  // Better Auth owns the user collection and its user_email_uidx index.
  // Creating the same index under MongoDB's default name (email_1) conflicts.
  let user = await database().collection("user").findOne({ email });
  if (user) {
    if (await adminList.findOne({ userId: user._id.toString() })) {
      console.log(
        "This account is already an admin. Password was not changed.",
      );
      return;
    }
    const prompt = createInterface({ input: stdin, output: stdout });
    const confirmation = await prompt.question(
      `Grant admin access to existing account ${email}? Type GRANT: `,
    );
    prompt.close();
    if (confirmation !== "GRANT")
      throw new Error("Admin provisioning cancelled.");
  } else {
    await createAuth(true).api.signUpEmail({
      body: { email, password, name: process.env.ADMIN_NAME || "CirklX Admin" },
    });
    user = await database().collection("user").findOne({ email });
  }
  if (!user) throw new Error("Account creation failed.");
  await adminList.updateOne(
    { userId: user._id.toString() },
    { $setOnInsert: { userId: user._id.toString(), createdAt: new Date() } },
    { upsert: true },
  );
  console.log(
    "Admin account is ready. Remove ADMIN_PASSWORD from the environment after provisioning.",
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
