"use client";
/* eslint-disable @next/next/no-img-element -- Admin previews support local and newly uploaded media. */
import { useCallback, useEffect, useState } from "react";
import { Plus, Pencil, Trash2, ArrowLeft, Search } from "lucide-react";
import {
  editorialSchema,
  type EditorialInput,
  type EditorialItem,
} from "@/lib/editorial-schema";
import type { Media } from "@/lib/content-schema";
import { adminRequest, uploadFile } from "./upload";

const blank = (kind: "blog" | "review"): EditorialInput => ({
  kind,
  title: "",
  description: "",
  order: 0,
  published: false,
  media: { url: "", publicId: "", resourceType: "image" },
  thumbnail: null,
  video: null,
  slug: "",
  category: "",
  date: new Date().toISOString().slice(0, 10),
  sections: kind === "blog" ? [{ heading: "", paragraphs: [""] }] : [],
  takeaway: "",
  followers: "",
  videoCaption: "",
  rating: 5,
});
type List = { items: EditorialItem[]; total: number; page: number };

export function EditorialManager({ kind }: { kind: "blog" | "review" }) {
  const [result, setResult] = useState<List>({ items: [], total: 0, page: 1 });
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [progress, setProgress] = useState<number | null>(null);
  const [editor, setEditor] = useState<
    (EditorialInput & { id?: string }) | null
  >(null);
  const label = kind === "blog" ? "Blogs" : "Reviews";
  const load = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      try {
        const data = await adminRequest<List>(
          `/api/admin/editorial?${new URLSearchParams({ kind, q: query, page: String(page) })}`,
          { signal },
        );
        if (!signal?.aborted) {
          setResult(data);
          setError("");
        }
      } catch (e) {
        if (!signal?.aborted)
          setError(e instanceof Error ? e.message : "Unable to load items.");
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [kind, query, page],
  );
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => void load(controller.signal), 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [load]);
  const update = <K extends keyof EditorialInput>(
    key: K,
    value: EditorialInput[K],
  ) => setEditor((current) => (current ? { ...current, [key]: value } : null));
  async function upload(
    file: File | undefined,
    slot: "media" | "thumbnail" | "video",
  ) {
    if (!file) return;
    setBusy(true);
    setError("");
    setProgress(0);
    try {
      update(
        slot,
        await uploadFile(
          file,
          slot === "video" ? "video" : "image",
          setProgress,
        ),
      );
      setNotice("File uploaded. Save your changes to use it.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setBusy(false);
      setProgress(null);
    }
  }
  async function save(event: React.FormEvent) {
    event.preventDefault();
    const parsed = editorialSchema.safeParse(editor);
    if (!parsed.success) {
      setError(
        `${parsed.error.issues[0].path.join(" ")}: ${parsed.error.issues[0].message}`,
      );
      return;
    }
    setBusy(true);
    setError("");
    try {
      await adminRequest("/api/admin/editorial", {
        method: "POST",
        body: JSON.stringify({
          ...parsed.data,
          ...(editor?.id ? { id: editor.id } : {}),
        }),
      });
      setEditor(null);
      setNotice("Saved. Published changes are now available on the website.");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to save.");
    } finally {
      setBusy(false);
    }
  }
  const section = (
    index: number,
    patch: Partial<EditorialInput["sections"][number]>,
  ) => {
    if (editor)
      update(
        "sections",
        editor.sections.map((item, i) =>
          i === index ? { ...item, ...patch } : item,
        ),
      );
  };
  return (
    <>
      <header className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">CONTENT STUDIO</p>
          <h1>
            {label}
            <span>.</span>
          </h1>
          <p className="admin-muted">
            {kind === "blog"
              ? "Write, publish, and update your articles."
              : "Manage the client reviews shown on your homepage."}
          </p>
        </div>
        {!editor && (
          <button
            className="admin-primary"
            onClick={() => {
              setEditor(blank(kind));
              setError("");
              setNotice("");
            }}
          >
            <Plus size={18} />
            Add {kind}
          </button>
        )}
      </header>
      {error && (
        <div className="admin-error" role="alert">
          {error}
        </div>
      )}
      {notice && (
        <div className="admin-notice" role="status">
          {notice}
        </div>
      )}
      {editor ? (
        <form className="admin-panel admin-form" onSubmit={save}>
          <fieldset disabled={busy} className="admin-editor-fieldset">
            <div className="admin-editor-heading">
              <h2>
                {editor.id ? "Edit" : "New"} {kind}
              </h2>
              <button
                type="button"
                className="admin-secondary"
                onClick={() => setEditor(null)}
              >
                <ArrowLeft size={16} />
                Back to {label.toLowerCase()}
              </button>
            </div>
            <div className="admin-editor-grid">
              <div className="admin-editor-fields">
                <label>
                  {kind === "blog" ? "Title" : "Client name"}
                  <input
                    required
                    maxLength={160}
                    value={editor.title}
                    onChange={(e) => update("title", e.target.value)}
                  />
                </label>
                <label>
                  {kind === "blog" ? "Summary" : "Review text"}
                  <textarea
                    required
                    maxLength={2000}
                    rows={5}
                    value={editor.description}
                    onChange={(e) => update("description", e.target.value)}
                  />
                </label>
                {kind === "blog" ? (
                  <>
                    <label>
                      URL slug
                      <input
                        required
                        pattern="[a-z0-9]+(-[a-z0-9]+)*"
                        maxLength={160}
                        placeholder="your-article-title"
                        value={editor.slug}
                        onChange={(e) => update("slug", e.target.value)}
                      />
                      <small className="admin-muted">
                        Website address: /blog/
                        {editor.slug || "your-article-title"}
                      </small>
                    </label>
                    <div className="admin-form-row">
                      <label>
                        Category
                        <input
                          required
                          maxLength={80}
                          value={editor.category}
                          onChange={(e) => update("category", e.target.value)}
                        />
                      </label>
                      <label>
                        Publication date
                        <input
                          type="date"
                          value={editor.date}
                          onChange={(e) => update("date", e.target.value)}
                        />
                      </label>
                    </div>
                    <h3>Article sections</h3>
                    {editor.sections.map((item, index) => (
                      <section
                        className="admin-article-section"
                        key={index}
                        aria-label={`Section ${index + 1}`}
                      >
                        <label>
                          Section {index + 1} heading
                          <input
                            required
                            maxLength={200}
                            value={item.heading}
                            onChange={(e) =>
                              section(index, { heading: e.target.value })
                            }
                          />
                        </label>
                        <label>
                          Paragraphs
                          <textarea
                            required
                            rows={7}
                            value={item.paragraphs.join("\n\n")}
                            onChange={(e) =>
                              section(index, {
                                paragraphs: e.target.value.split(/\n\s*\n/),
                              })
                            }
                          />
                          <small className="admin-muted">
                            Separate paragraphs with a blank line.
                          </small>
                        </label>
                        <label>
                          Bullet points (optional)
                          <textarea
                            rows={3}
                            value={item.bullets?.join("\n") || ""}
                            onChange={(e) =>
                              section(index, {
                                bullets: e.target.value
                                  ? e.target.value.split("\n")
                                  : [],
                              })
                            }
                          />
                          <small className="admin-muted">
                            One point per line.
                          </small>
                        </label>
                        <button
                          type="button"
                          className="admin-secondary"
                          disabled={editor.sections.length === 1}
                          onClick={() =>
                            update(
                              "sections",
                              editor.sections.filter((_, i) => i !== index),
                            )
                          }
                        >
                          <Trash2 size={16} />
                          Remove section
                        </button>
                      </section>
                    ))}
                    <button
                      type="button"
                      className="admin-secondary"
                      disabled={editor.sections.length >= 50}
                      onClick={() =>
                        update("sections", [
                          ...editor.sections,
                          { heading: "", paragraphs: [""] },
                        ])
                      }
                    >
                      <Plus size={16} />
                      Add section
                    </button>
                    <label>
                      Key takeaway
                      <textarea
                        maxLength={2000}
                        rows={3}
                        value={editor.takeaway}
                        onChange={(e) => update("takeaway", e.target.value)}
                      />
                    </label>
                  </>
                ) : (
                  <>
                    <label>
                      Client detail / followers
                      <input
                        maxLength={80}
                        value={editor.followers}
                        onChange={(e) => update("followers", e.target.value)}
                        placeholder="112k Followers"
                      />
                    </label>
                    <label>
                      Rating
                      <select
                        value={editor.rating}
                        onChange={(e) =>
                          update("rating", Number(e.target.value))
                        }
                      >
                        {[1, 2, 3, 4, 5].map((value) => (
                          <option key={value} value={value}>
                            {value} {value === 1 ? "star" : "stars"}
                          </option>
                        ))}
                      </select>
                    </label>
                    {editor.video && (
                      <label>
                        Video caption (optional)
                        <textarea
                          maxLength={600}
                          rows={3}
                          value={editor.videoCaption}
                          onChange={(e) =>
                            update("videoCaption", e.target.value)
                          }
                        />
                        <small className="admin-muted">
                          Leave empty to use the review text.
                        </small>
                      </label>
                    )}
                  </>
                )}
                <div className="admin-form-row">
                  <label>
                    Display order
                    <input
                      required
                      type="number"
                      min={0}
                      max={100000}
                      value={editor.order}
                      onChange={(e) => update("order", Number(e.target.value))}
                    />
                  </label>
                  <label className="admin-check">
                    <input
                      type="checkbox"
                      checked={editor.published}
                      onChange={(e) => update("published", e.target.checked)}
                    />
                    Published
                  </label>
                </div>
              </div>
              <div className="admin-editor-fields">
                <MediaField
                  label={kind === "blog" ? "Cover image" : "Client photo"}
                  media={editor.media}
                  onFile={(file) => void upload(file, "media")}
                />
                {kind === "review" && (
                  <>
                    <MediaField
                      label="Review video (optional)"
                      media={editor.video}
                      video
                      onFile={(file) => void upload(file, "video")}
                    />
                    {editor.video && (
                      <>
                        <MediaField
                          label="Video poster"
                          media={editor.thumbnail}
                          onFile={(file) => void upload(file, "thumbnail")}
                        />
                        <button
                          type="button"
                          className="admin-secondary"
                          onClick={() => {
                            update("video", null);
                            update("thumbnail", null);
                          }}
                        >
                          Remove video
                        </button>
                      </>
                    )}
                  </>
                )}
                {progress !== null && (
                  <p role="status">Uploading: {progress}%</p>
                )}
              </div>
            </div>
            <div className="admin-form-footer">
              <button
                type="button"
                className="admin-secondary"
                onClick={() => setEditor(null)}
              >
                Cancel
              </button>
              <button type="submit" className="admin-primary">
                {busy ? "Saving…" : "Save changes"}
              </button>
            </div>
          </fieldset>
        </form>
      ) : (
        <>
          <div className="admin-toolbar">
            <label className="admin-search">
              <Search size={18} />
              <input
                type="search"
                aria-label={`Search ${label.toLowerCase()}`}
                placeholder={`Search ${label.toLowerCase()}…`}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
              />
            </label>
            <p className="admin-muted">{result.total} items</p>
            <button
              className="admin-secondary"
              disabled={loading || busy}
              onClick={() => void load()}
            >
              Refresh
            </button>
          </div>
          {loading ? (
            <p role="status">Loading {label.toLowerCase()}…</p>
          ) : result.items.length ? (
            <div className="admin-content-grid">
              {result.items.map((item) => (
                <article className="admin-card" key={item.id}>
                  <div className="admin-card-media">
                    <img src={item.media.url} alt={item.title} />
                  </div>
                  <div className="admin-card-body">
                    <span className="admin-badge">
                      {item.published ? "Published" : "Draft"}
                    </span>
                    <h2>{item.title}</h2>
                    <p className="admin-muted">
                      {kind === "blog"
                        ? item.category
                        : `${item.rating} / 5 stars`}
                    </p>
                    <div className="admin-card-actions">
                      <button
                        className="admin-secondary"
                        disabled={busy}
                        onClick={() => {
                          setEditor(item);
                          setError("");
                          setNotice("");
                        }}
                      >
                        <Pencil size={16} />
                        Edit
                      </button>
                      <button
                        className="admin-secondary"
                        disabled={busy}
                        aria-label={`Delete ${item.title}`}
                        onClick={async () => {
                          if (
                            !window.confirm(
                              `Delete “${item.title}”? This cannot be undone.`,
                            )
                          )
                            return;
                          setBusy(true);
                          setError("");
                          try {
                            await adminRequest("/api/admin/editorial", {
                              method: "DELETE",
                              body: JSON.stringify({ id: item.id }),
                            });
                            setNotice("Item deleted.");
                            if (result.items.length === 1 && page > 1)
                              setPage(page - 1);
                            else await load();
                          } catch (e) {
                            setError(
                              e instanceof Error
                                ? e.message
                                : "Unable to delete.",
                            );
                          } finally {
                            setBusy(false);
                          }
                        }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="admin-empty">
              <h2>
                {query ? "No matching items" : `No ${label.toLowerCase()} yet`}
              </h2>
              <p>
                {query
                  ? "Try another search."
                  : `Add your first ${kind} to get started.`}
              </p>
            </div>
          )}
          <div className="admin-pagination">
            <button
              className="admin-secondary"
              disabled={page <= 1 || loading || busy}
              onClick={() => setPage(page - 1)}
            >
              Previous
            </button>
            <span>
              Page {page} of {Math.max(1, Math.ceil(result.total / 12))}
            </span>
            <button
              className="admin-secondary"
              disabled={page * 12 >= result.total || loading || busy}
              onClick={() => setPage(page + 1)}
            >
              Next
            </button>
          </div>
        </>
      )}
    </>
  );
}
function MediaField({
  label,
  media,
  video = false,
  onFile,
}: {
  label: string;
  media: Media | null;
  video?: boolean;
  onFile: (file: File | undefined) => void;
}) {
  return (
    <label className="admin-upload">
      {label}
      {media?.url &&
        (video ? (
          <video src={media.url} controls preload="metadata" playsInline />
        ) : (
          <img src={media.url} alt="Current image" />
        ))}
      <span>{media?.url ? "Replace file" : "Choose file"}</span>
      <input
        type="file"
        accept={
          video
            ? "video/mp4,video/webm,video/quicktime"
            : "image/jpeg,image/png,image/webp,image/avif"
        }
        onChange={(e) => {
          onFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <small>
        {video
          ? "MP4, WebM, MOV · Up to 100 MB"
          : "JPG, PNG, WebP, AVIF · Up to 10 MB"}
      </small>
    </label>
  );
}
