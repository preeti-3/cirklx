import Link from "next/link";
import {
  Film,
  Images,
  ArrowUpRight,
  CheckCircle2,
  FileClock,
  BookOpen,
  MessageSquare,
} from "lucide-react";
import { requireAdmin } from "@/lib/admin";
import { contents } from "@/lib/content-store";
import { editorial } from "@/lib/editorial-store";
export default async function Dashboard() {
  await requireAdmin();
  const [reels, gallery, published, drafts, recent, blogs, reviews, editorialPublished, editorialDrafts] = await Promise.all([
    contents().countDocuments({ kind: "reel" }),
    contents().countDocuments({ kind: "gallery" }),
    contents().countDocuments({ published: true }),
    contents().countDocuments({ published: false }),
    contents().find().sort({ updatedAt: -1 }).limit(5).toArray(),
    editorial().countDocuments({ kind: "blog" }),
    editorial().countDocuments({ kind: "review" }),
    editorial().countDocuments({ published: true }),
    editorial().countDocuments({ published: false }),
  ]);
  return (
    <>
      <header className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">YOUR CREATIVE SPACE</p>
          <h1>
            Content overview<span>.</span>
          </h1>
          <p className="admin-muted">
            A fresh perspective starts with your next update.
          </p>
        </div>
        <Link href="/admin/reels" className="admin-primary">
          Add a reel <ArrowUpRight size={18} />
        </Link>
      </header>
      <section className="admin-stats" aria-label="Content totals">
        {(
          [
            ["Total reels", reels, Film],
            ["Gallery images", gallery, Images],
            ["Blog articles", blogs, BookOpen],
            ["Client reviews", reviews, MessageSquare],
            ["Published", published + editorialPublished, CheckCircle2],
            ["Drafts", drafts + editorialDrafts, FileClock],
          ] as const
        ).map(([label, count, Icon]) => (
          <article key={String(label)}>
            <Icon size={22} />
            <strong>{String(count)}</strong>
            <p>{String(label)}</p>
          </article>
        ))}
      </section>
      <section className="admin-banner">
        <p className="admin-eyebrow">MAKE IT WORTH THE SCROLL</p>
        <h2>
          Your best work deserves
          <br />
          <em>to be seen.</em>
        </h2>
        <p>
          Upload new projects, curate your gallery, and keep your story moving.
        </p>
        <Link href="/admin/gallery" className="admin-primary">
          Manage gallery <ArrowUpRight size={18} />
        </Link>
      </section>
      <section className="admin-panel">
        <h2>Recently updated</h2>
        {recent.length ? (
          recent.map((item) => (
            <Link
              className="admin-recent"
              key={item._id.toString()}
              href={`/admin/${item.kind === "reel" ? "reels" : "gallery"}?edit=${item._id}`}
            >
              <span>
                {item.title}
                <small>{item.category}</small>
              </span>
              <span className="admin-badge">
                {item.published ? "Published" : "Draft"}
              </span>
            </Link>
          ))
        ) : (
          <p className="admin-muted">
            Your portfolio starts here. Add your first reel or gallery image.
          </p>
        )}
      </section>
    </>
  );
}
