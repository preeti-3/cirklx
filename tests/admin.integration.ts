import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { randomUUID } from "node:crypto";
import { MongoMemoryReplSet } from "mongodb-memory-server";
import { createAuth } from "../lib/auth";
import { database, mongoClient } from "../lib/db";
import { assets, contents, saveContent } from "../lib/content-store";
import { legacyContent } from "../lib/legacy-content";
import { cleanupMedia } from "../lib/media-cleanup";
import { mediaCloud } from "../lib/cloudinary";
import { legacyEditorial } from "../lib/legacy-editorial";

test(
  "admin authorization, publish lifecycle, and shared-media cleanup",
  { timeout: 180000 },
  async () => {
    // Optional fallback for Windows environments unable to launch the mongod test binary.
    // Always use a new, isolated database; never clear the configured application database.
    const external = process.env.CIRKLX_TEST_ATLAS === "1";
    if (external && !process.env.MONGODB_URI)
      throw new Error("Set MONGODB_URI for the Atlas test fallback.");
    const repl = external
      ? null
      : await MongoMemoryReplSet.create({ replSet: { count: 1 } });
    const origin = "http://localhost:3102";
    process.env.MONGODB_URI = external
      ? process.env.MONGODB_URI!
      : repl!.getUri();
    const testDatabase = external
      ? `cirklx_integration_${randomUUID().replaceAll("-", "")}`
      : "cirklx_integration";
    process.env.MONGODB_DB = testDatabase;
    process.env.BETTER_AUTH_SECRET =
      "integration-only-secret-with-at-least-32-characters";
    process.env.BETTER_AUTH_URL = origin;
    process.env.CLOUDINARY_CLOUD_NAME = "test";
    process.env.CLOUDINARY_API_KEY = "test";
    process.env.CLOUDINARY_API_SECRET = "test";
    const child = spawn(
      process.execPath,
      ["node_modules/next/dist/bin/next", "start", "-p", "3102"],
      { env: process.env, stdio: "pipe", windowsHide: true },
    );
    let logs = "";
    child.stdout.on("data", (data) => {
      logs += String(data);
    });
    child.stderr.on("data", (data) => {
      logs += String(data);
    });
    try {
      let ready = false;
      for (let i = 0; i < 60; i++) {
        try {
          const response = await fetch(`${origin}/admin/login`);
          if (response.ok) {
            ready = true;
            break;
          }
        } catch {
          /* Server starting. */
        }
        await new Promise((resolve) => setTimeout(resolve, 500));
      }
      assert.ok(
        ready,
        `Production server failed to start: ${logs.slice(-1000)}`,
      );
      const auth = createAuth(true);
      const user = await auth.api.signUpEmail({
        body: {
          email: "admin@example.test",
          password: "local-integration-password",
          name: "Test Admin",
        },
      });
      const signIn = await fetch(`${origin}/api/auth/sign-in/email`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Origin: origin },
        body: JSON.stringify({
          email: "admin@example.test",
          password: "local-integration-password",
        }),
      });
      assert.equal(signIn.status, 200);
      const cookie = signIn.headers
        .getSetCookie()
        .map((value) => value.split(";")[0])
        .join("; ");
      assert.ok(cookie);
      const request = (
        route: string,
        method = "GET",
        data?: unknown,
        withCookie = true,
        requestOrigin = origin,
      ) =>
        fetch(`${origin}${route}`, {
          method,
          headers: {
            "Content-Type": "application/json",
            Origin: requestOrigin,
            ...(withCookie ? { Cookie: cookie } : {}),
          },
          body: data === undefined ? undefined : JSON.stringify(data),
          redirect: "manual",
        });
      assert.equal(
        (await request("/api/admin/content", "GET", undefined, false)).status,
        401,
      );
      assert.equal(
        (
          await request(
            "/api/admin/editorial?kind=blog",
            "GET",
            undefined,
            false,
          )
        ).status,
        401,
      );
      assert.equal(
        (await request("/api/admin/editorial", "POST", {}, false)).status,
        401,
      );
      assert.equal(
        (await request("/api/admin/content")).status,
        401,
        "A valid non-admin session must be denied",
      );
      assert.equal(
        (await request("/api/admin/uploads", "POST", {}, false)).status,
        401,
      );
      assert.equal(
        (await request("/admin", "GET", undefined, false)).status,
        307,
      );
      await database().collection("admins").insertOne({ userId: user.user.id });
      assert.equal(
        (
          await request(
            "/api/admin/editorial",
            "POST",
            {},
            true,
            "https://evil.test",
          )
        ).status,
        403,
      );
      assert.equal((await request("/api/admin/content")).status, 200);
      assert.equal(
        (
          await request(
            "/api/admin/content",
            "POST",
            {},
            true,
            "https://evil.test",
          )
        ).status,
        403,
      );
      assert.equal(
        (
          await request("/api/auth/sign-up/email", "POST", {
            email: "public@example.test",
            password: "public-password-test",
            name: "Public",
          })
        ).status >= 400,
        true,
      );
      const seed = legacyContent()[0];
      const media = {
        url: "https://res.cloudinary.com/test/video/upload/shared.mp4",
        publicId: "cirklx/shared",
        resourceType: "video" as const,
      };
      const thumbnail = {
        url: "https://res.cloudinary.com/test/image/upload/thumb.webp",
        publicId: "cirklx/thumb",
        resourceType: "image" as const,
      };
      const old = new Date(Date.now() - 48 * 3600 * 1000);
      for (const item of [media, thumbnail])
        await assets().insertOne({
          _id: `${item.resourceType}:${item.publicId}`,
          state: "ready",
          resourceType: item.resourceType,
          url: item.url,
          createdAt: old,
          touchedAt: old,
        });
      const input = {
        ...seed,
        media,
        thumbnail,
        title: "Integration reel",
        published: false,
      };
      assert.equal(
        (
          await request("/api/admin/content", "POST", {
            ...input,
            thumbnail: null,
          })
        ).status,
        400,
      );
      assert.equal(
        (
          await request("/api/admin/content", "POST", {
            ...input,
            media: { ...media, publicId: "untracked" },
          })
        ).status,
        409,
      );
      const created = await request("/api/admin/content", "POST", input);
      assert.equal(created.status, 200);
      const { id } = await created.json();
      let home = await (await fetch(origin)).text();
      assert.equal(
        home.includes("shared.mp4"),
        false,
        "Draft media must not leak to public pages",
      );
      assert.equal(
        (
          await request("/api/admin/content", "POST", {
            ...input,
            id,
            published: true,
          })
        ).status,
        200,
      );
      home = await (await fetch(origin)).text();
      assert.equal(
        home.includes("shared.mp4"),
        true,
        "Publishing invalidates the public cache",
      );
      assert.equal(
        (
          await request("/api/admin/content", "POST", {
            ...input,
            id,
            published: false,
          })
        ).status,
        200,
      );
      home = await (await fetch(origin)).text();
      assert.equal(
        home.includes("shared.mp4"),
        false,
        "Unpublishing invalidates the public cache",
      );
      const secondId = await saveContent({ ...input, title: "Shared reel" });
      assert.ok(secondId);
      const filtered = await (
        await request("/api/admin/content?q=Shared&page=1")
      ).json();
      assert.equal(filtered.total, 1);
      const byCategory = await (
        await request("/api/admin/content?q=school%20reels")
      ).json();
      assert.equal(
        byCategory.total,
        2,
        "Reel searches include categories even when the title differs",
      );
      const noRegex = await (await request("/api/admin/content?q=.*")).json();
      assert.equal(noRegex.total, 0, "Search input is treated as literal text");

      const blogSeed = legacyEditorial().find((item) => item.kind === "blog")!;
      const blogInput = {
        ...blogSeed,
        slug: "integration-blog",
        title: "Integration article",
        media: thumbnail,
        published: false,
      };
      assert.equal(
        (
          await request("/api/admin/editorial", "POST", {
            ...blogInput,
            media: { ...thumbnail, publicId: "untracked" },
          })
        ).status,
        409,
      );
      const blogCreated = await request(
        "/api/admin/editorial",
        "POST",
        blogInput,
      );
      assert.equal(blogCreated.status, 200);
      const { id: blogId } = await blogCreated.json();
      assert.equal(
        (await fetch(`${origin}/blog/integration-blog`)).status,
        404,
        "Draft articles are not public",
      );
      assert.equal(
        (
          await request("/api/admin/editorial", "POST", {
            ...blogInput,
            id: blogId,
            published: true,
          })
        ).status,
        200,
      );
      const article = await fetch(`${origin}/blog/integration-blog`);
      assert.equal(article.status, 200, "New slugs work without rebuilding");
      assert.ok((await article.text()).includes("Integration article"));
      assert.ok(
        (await (await fetch(`${origin}/blog`)).text()).includes(
          "Integration article",
        ),
      );
      assert.equal(
        (await request("/api/admin/editorial", "POST", blogInput)).status,
        409,
        "Blog slugs must be unique",
      );
      assert.equal(
        (
          await request("/api/admin/editorial", "POST", {
            ...blogInput,
            id: blogId,
            slug: "renamed-blog",
            published: true,
          })
        ).status,
        200,
      );
      assert.equal(
        (await fetch(`${origin}/blog/integration-blog`)).status,
        404,
      );
      assert.equal((await fetch(`${origin}/blog/renamed-blog`)).status, 200);
      assert.equal(
        (
          await request("/api/admin/editorial", "POST", {
            ...blogInput,
            id: blogId,
            slug: "renamed-blog",
            published: false,
          })
        ).status,
        200,
      );
      assert.equal(
        (await fetch(`${origin}/blog/renamed-blog`)).status,
        404,
        "Unpublishing invalidates article pages",
      );
      const reviewSeed = legacyEditorial().find(
        (item) => item.kind === "review",
      )!;
      const reviewInput = {
        ...reviewSeed,
        title: "Integration reviewer",
        description: "Unique client feedback for integration testing.",
        media: thumbnail,
        thumbnail: null,
        video: null,
        published: false,
      };
      const reviewCreated = await request(
        "/api/admin/editorial",
        "POST",
        reviewInput,
      );
      assert.equal(reviewCreated.status, 200);
      const { id: reviewId } = await reviewCreated.json();
      assert.equal(
        (await (await fetch(origin)).text()).includes(reviewInput.description),
        false,
      );
      assert.equal(
        (
          await request("/api/admin/editorial", "POST", {
            ...reviewInput,
            id: reviewId,
            published: true,
          })
        ).status,
        200,
      );
      assert.ok(
        (await (await fetch(origin)).text()).includes(reviewInput.description),
        "Published review text appears on the homepage",
      );
      assert.equal(
        (await request("/api/admin/editorial", "DELETE", { id: reviewId }))
          .status,
        200,
      );
      assert.equal(
        (await (await fetch(origin)).text()).includes(reviewInput.description),
        false,
      );
      assert.equal(
        (await request("/api/admin/content", "DELETE", { id })).status,
        200,
      );
      await assets().updateMany({}, { $set: { touchedAt: old } });
      assert.equal(
        (await cleanupMedia()).eligible,
        0,
        "Shared referenced media must be retained",
      );
      await contents().deleteMany({});
      assert.equal(
        (await cleanupMedia()).eligible,
        1,
        "Draft blog covers remain protected from media cleanup",
      );
      assert.equal(
        (await request("/api/admin/editorial", "DELETE", { id: blogId }))
          .status,
        200,
      );
      await assets().updateMany({}, { $set: { touchedAt: old } });
      assert.equal((await cleanupMedia()).eligible, 2);
      const cloud = mediaCloud();
      const destroy = cloud.uploader.destroy;
      const deleted: string[] = [];
      cloud.uploader.destroy = (async (publicId: string) => {
        deleted.push(publicId);
        return { result: "ok" };
      }) as typeof destroy;
      try {
        assert.equal((await cleanupMedia(true)).removed, 2);
        assert.equal(deleted.length, 2);
      } finally {
        cloud.uploader.destroy = destroy;
      }
      assert.equal(await assets().countDocuments(), 0);
      const signOut = await request("/api/auth/sign-out", "POST", {});
      assert.equal(signOut.status, 200);
      assert.equal(
        (await request("/api/admin/content")).status,
        401,
        "Logging out revokes the session",
      );
    } finally {
      if (child.exitCode === null) {
        child.kill();
        await Promise.race([
          once(child, "exit"),
          new Promise((resolve) => setTimeout(resolve, 5000)),
        ]);
      }
      try {
        if (
          external &&
          database().databaseName === testDatabase &&
          /^cirklx_integration_[a-f0-9]{32}$/.test(testDatabase)
        )
          await database().dropDatabase();
      } finally {
        await mongoClient().close();
        await repl?.stop();
      }
    }
  },
);
