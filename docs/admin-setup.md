# CirklX content studio

The studio is at `/admin`. It manages reels, blog articles, client reviews, and three gallery sections: Graphics, Product, and Branding. A lower display order appears first. Published featured reels appear on the home page; all published reels appear under Work. Published blogs appear on the home page and under `/blog`; published reviews appear in the home page testimonial slider. Drafts are accessible only to admins.

## Local setup

1. Install dependencies with `npm install`. Use Node.js 22.18+ or 24.
2. Copy `.env.example` to `.env.local` and fill the blank values. Never commit this file.
3. Set up a dedicated MongoDB Atlas database (or a replica set). Content/media transactions require a replica set. Grant the application access to that database and configure Atlas network access for the development/deployment host.
4. Generate a random `BETTER_AUTH_SECRET` using the command in `.env.example`. Set `BETTER_AUTH_URL` to the exact application origin. Use HTTPS in production; Better Auth uses secure cookies for HTTPS origins. Use the same origin in your browser locally (localhost and 127.0.0.1 differ).
5. Configure Cloudinary and create two **signed** upload presets. Set their names in `CLOUDINARY_IMAGE_PRESET` and `CLOUDINARY_VIDEO_PRESET`. Image preset: allow jpg, jpeg, png, webp, avif; maximum file size **10485760** bytes. Video preset: allow mp4, webm, mov; maximum file size **104857600** bytes. Disable overwrites, avoid transformations that change original format, and use public upload delivery. These preset limits enforce size restrictions at Cloudinary, since direct-upload bytes bypass the application server. The server also verifies uploaded resources before accepting them into content.
6. Set `ADMIN_EMAIL`, `ADMIN_NAME`, and a unique `ADMIN_PASSWORD` of at least 12 characters locally. Run `npm run admin:provision`, then remove `ADMIN_PASSWORD`. The command creates the account using Better Auth password hashing and adds its ID to the admin allowlist. It is idempotent for existing admins; promotion of an existing non-admin account requires typing GRANT in the terminal. Public signup is disabled. The script does not reset existing passwords.
7. Run `npm run content:migrate` to preview the legacy import. Run `npm run content:migrate -- --apply` to import existing local paths, or add `--upload-media` to upload those files to Cloudinary. The migration adds indexes, uses stable legacy keys, and preserves existing content edits on reruns. You may run with `--upload-media --apply` later to upgrade existing legacy media. Original files in `public` are never removed. Back up the database before applying imports, and verify the resulting portfolio before removing any legacy assets yourself.
8. Run `npm run editorial:migrate` to preview the six existing articles and three reviews. Run `npm run editorial:migrate -- --apply` to import them with existing local media paths. Stable legacy keys and unique blog slugs prevent duplicate imports, and reruns preserve existing edits. Reviews and articles are stored in the `editorial` collection; reels and galleries remain in `content`.
9. Run `npm run dev`, then open `http://localhost:3000/admin`.

With no MongoDB URI configured, the public website uses the original local portfolio so local previews still work. Once configured, MongoDB is authoritative: an empty collection yields empty states, and database failures yield a temporary-unavailability message. Configure and migrate the database before launching the configured site. Published content is cached for five minutes; admin edits invalidate it immediately. Restart/redeploy after CLI migrations to clear earlier caches.

## Client workflow

Add or edit a reel, upload a video and thumbnail, enter the Instagram details, choose its category/order, and save as a draft or publish it. Gallery images require descriptive alt text. Bulk upload creates up to 20 drafts per batch; review their titles and descriptions before publishing. If a batch fails, the UI reports how many items were saved; retry the remaining files. Use the numeric Display order to reorder content. Use Preview to check media before saving. Delete asks for confirmation. Discarding changes leaves the original record intact.

Reel search matches titles, descriptions, categories, Instagram handles, and the Search keywords field. Multiple words may match across fields, ignoring case and extra spaces. For example, `school reels` finds the School Reels category without requiring those words in the title. Public reel search uses the same word matching and resets a previously selected category when typing a new search.

Under Blogs, edit the title, summary, cover image, URL slug, category, optional date, article sections, and key takeaway. Separate paragraphs with blank lines and bullet points with single newlines. Blog slugs must be unique lowercase words separated by hyphens. Newly published slugs work without rebuilding. Changing a slug retires the old URL; drafts and deleted articles return 404 publicly.

Under Reviews, edit the client name/photo, review text, client detail or follower count, and rating. A video is optional; attaching one requires a poster image and adds a video slide alongside the text review. The video caption can be shorter than the full review. Both kinds support display order, drafts, publication, edits, and deletion. The dashboard totals include blogs and reviews.

## MongoDB DNS troubleshooting

If login returns 500 and the terminal reports `querySrv ECONNREFUSED`, your DNS resolver may be refusing MongoDB Atlas SRV queries. When public DNS resolves the cluster successfully, add `MONGODB_DNS_SERVERS=1.1.1.1,8.8.8.8` to `.env.local`, then fully restart the development server. This optional setting changes Node.js DNS queries for this process only; it does not change your machine's network configuration. Leave it unset on networks and deployment hosts whose default DNS works. A successful DNS lookup does not by itself verify database credentials or Atlas network access.

## Media lifecycle

Every signed upload is recorded before it starts. Its Cloudinary ID and URL are verified server-side before content can reference it. Replaced, deleted, failed, and abandoned media are retained for at least 24 hours, then become eligible for cleanup if no content record (including drafts) references them. Shared assets remain intact. Referenced media is never deleted in the request that deletes a content item.

Run `npm run media:cleanup` for a dry run. Run `npm run media:cleanup -- --apply` to remove eligible files and tracking records. The cleanup command uses transactions to coordinate with content attachment, and retries assets left in a deleting state after service failures. It processes up to 1000 candidates per run; repeat as needed. Run it daily through your hosting scheduler or an operator using the same environment. No schedule is installed automatically. Do not expose the command through a public endpoint.

## Authentication and deployment

Better Auth stores sessions and hashed credentials in MongoDB and provides cookie security, origin validation, and database-backed login rate limiting. Every content and upload endpoint independently checks the session and `admins` allowlist. Mutations also check the request origin. Secrets are never returned to the browser. Cloudinary upload signatures are issued only to admins with fixed parameters and unique IDs. Browser-reported media URLs are not trusted.

Apply the environment values to your host, change the auth URL to its HTTPS origin, then run `npm run typecheck`, `npm run lint`, `npm run test:admin`, and `npm run build`. The app requires a Node.js backend; static export cannot support the studio. Configure database backups and monitor Cloudinary storage/bandwidth for your expected video volume.

The home, Work, and blog listing pages render on request so builds do not need a live database connection. Their CMS queries retain the five-minute tagged cache. Atlas must still allow connections from the deployed runtime: allowing a developer's current IP does not allow the hosting provider's outbound IP addresses. A successful build does not verify runtime database access.

After building, `npm run test:admin:integration` starts a temporary local MongoDB replica set and production server on port 3102. It verifies login/logout, admin authorization, draft/publish visibility and cache invalidation, and shared-media cleanup. MongoDB's test binary downloads on first use. Cloudinary deletion is mocked; real uploads still require a smoke test with your own service credentials before launch.

If Windows Application Control blocks the downloaded `mongod` executable, the integration suite cannot run on that machine. Run the suite in an approved development or CI environment. Do not disable application control to run it.

With explicit operator approval, an alternative is `CIRKLX_TEST_ATLAS=1` with the integration runner and an already configured `MONGODB_URI`. This creates a uniquely named `cirklx_integration_<random ID>` database and deletes only that generated database afterward. It does not use or clear the application database. This option creates remote test records and requires database creation/deletion privileges; do not enable it for routine local tests.

For lost credentials, use a trusted database operator to revoke the old admin allowlist entry and its sessions, and provision a replacement admin account with another email. To revoke access, delete that user's entry from `admins` and revoke its Better Auth sessions. Use the auth library's supported account management APIs for password rotation. There is no public password reset or registration flow in this implementation.

Service credentials are intentionally empty. No production data, deployment, or live service configuration is changed by adding this code.
