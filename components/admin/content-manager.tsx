"use client";
/* eslint-disable @next/next/no-img-element -- Admin previews include local legacy files and freshly uploaded media. */
import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Upload,
  ArrowLeft,
  Eye,
} from "lucide-react";
import {
  contentSchema,
  galleryCategories,
  reelCategories,
  type ContentInput,
  type ContentItem,
  type Media,
} from "@/lib/content-schema";
import { adminRequest, uploadFile } from "./upload";

const blank = (kind: "reel" | "gallery"): ContentInput => ({
  kind,
  title: "",
  description: "",
  keywords: "",
  alt: "",
  category: kind === "reel" ? "School Reels" : "Graphics",
  handle: "",
  instagramUrl: "",
  followers: "",
  order: 0,
  featured: true,
  published: false,
  media: {
    url: "",
    publicId: "",
    resourceType: kind === "reel" ? "video" : "image",
  },
  thumbnail: null,
});
type ListResult = { items: ContentItem[]; total: number; page: number; categories: string[] };

export function ContentManager({ kind }: { kind: "reel" | "gallery" }) {
  const [result, setResult] = useState<ListResult>({
    items: [],
    total: 0,
    page: 1,
    categories: [],
  });
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editor, setEditor] = useState<(ContentInput & { id?: string }) | null>(
    null,
  );
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [fields, setFields] = useState<Record<string, string[]>>({});
  const [preview, setPreview] = useState(false);
  const bulkInput = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const searchParams = useSearchParams();
  const editId = searchParams.get("edit");
  const categories = kind === "reel"
    ? Array.from(new Set([...reelCategories, ...result.categories, ...(category ? [category] : [])]))
    : galleryCategories;
  const load = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      try {
        const data = await adminRequest<ListResult>(
          `/api/admin/content?${new URLSearchParams({ kind, q: query, category, page: String(page) })}`,
          { signal },
        );
        setResult(data);
      } catch (e) {
        if (!signal?.aborted)
          setError(e instanceof Error ? e.message : "Unable to load content.");
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [kind, query, category, page],
  );
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      void load(controller.signal);
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [load]);
  useEffect(() => {
    if (!editId) return;
    const controller = new AbortController();
    adminRequest<ContentItem>(`/api/admin/content/${editId}`, {
      signal: controller.signal,
    })
      .then((item) => {
        if (item.kind === kind) setEditor(item);
      })
      .catch((e) => {
        if (!controller.signal.aborted) setError(e.message);
      });
    return () => controller.abort();
  }, [editId, kind]);
  useEffect(() => {
    if (editor) heading.current?.focus();
  }, [!!editor]); // eslint-disable-line react-hooks/exhaustive-deps
  const update = <K extends keyof ContentInput>(
    key: K,
    value: ContentInput[K],
  ) => setEditor((current) => (current ? { ...current, [key]: value } : null));
  const fieldError = (key: string) =>
    fields[key] ? (
      <small className="admin-field-error" role="alert">
        {fields[key][0]}
      </small>
    ) : null;
  async function upload(file: File | undefined, slot: "media" | "thumbnail") {
    if (!file) return;
    setBusy(true);
    setError("");
    setProgress(0);
    try {
      const media = await uploadFile(
        file,
        slot === "media" && kind === "reel" ? "video" : "image",
        setProgress,
      );
      update(slot, media);
      setNotice("File uploaded. Save your changes to add it to the portfolio.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setBusy(false);
      setProgress(null);
    }
  }
  async function bulkUpload(files: FileList | null) {
    if (!files?.length) return;
    if (files.length > 20) {
      setError("Choose up to 20 images at a time.");
      return;
    }
    setBusy(true);
    setError("");
    let saved = 0;
    try {
      for (const file of Array.from(files)) {
        setNotice(`Uploading ${saved + 1} of ${files.length}: ${file.name}`);
        setProgress(0);
        const media = await uploadFile(file, "image", setProgress);
        const title = file.name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " ");
        await adminRequest("/api/admin/content", {
          method: "POST",
          body: JSON.stringify({
            ...blank("gallery"),
            title,
            alt: title,
            category: category || "Graphics",
            order: saved,
            media,
          }),
        });
        saved++;
      }
      setNotice(
        `${saved} images saved as drafts. Review their descriptions before publishing.`,
      );
    } catch (e) {
      setError(
        `${saved} images saved. ${e instanceof Error ? e.message : "Upload failed."} Retry the remaining files.`,
      );
    } finally {
      setBusy(false);
      setProgress(null);
      if (bulkInput.current) bulkInput.current.value = "";
      await load();
    }
  }
  return (
    <>
      <header className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">CURATE YOUR PORTFOLIO</p>
          <h1>
            {kind === "reel" ? "Reels" : "Gallery"}
            <span>.</span>
          </h1>
          <p className="admin-muted">
            {kind === "reel"
              ? "Stories that stop the scroll."
              : "Give your creative work a place to shine."}{" "}
            Lower order numbers appear first.
          </p>
        </div>
        {!editor && (
          <div className="admin-actions">
            {kind === "gallery" && (
              <>
                <input
                  ref={bulkInput}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  multiple
                  hidden
                  onChange={(event) => {
                    void bulkUpload(event.target.files);
                  }}
                />
                <button
                  disabled={busy}
                  className="admin-secondary"
                  onClick={() => bulkInput.current?.click()}
                >
                  <Upload size={17} /> Bulk upload
                </button>
              </>
            )}
            <button
              disabled={busy}
              className="admin-primary"
              onClick={() => {
                setEditor(blank(kind));
                setFields({});
                setError("");
                setNotice("");
              }}
            >
              <Plus size={18} /> Add {kind === "reel" ? "reel" : "image"}
            </button>
          </div>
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
      {progress !== null && (
        <div className="admin-progress">
          <label htmlFor="upload-progress">Uploading… {progress}%</label>
          <progress id="upload-progress" value={progress} max={100} />
        </div>
      )}
      {editor ? (
        <section className="admin-panel">
          <div className="admin-editor-heading">
            <h2 ref={heading} tabIndex={-1}>
              {editor.id ? "Edit" : "New"}{" "}
              {kind === "reel" ? "reel" : "gallery image"}
            </h2>
            <button
              className="admin-secondary"
              disabled={busy}
              onClick={() => {
                if (
                  window.confirm(
                    "Discard unsaved changes and return to the list?",
                  )
                ) {
                  setEditor(null);
                  setPreview(false);
                  setFields({});
                  setError("");
                }
              }}
            >
              <ArrowLeft size={16} /> Back to list
            </button>
          </div>
          <form
            className="admin-form"
            onSubmit={async (event) => {
              event.preventDefault();
              setError("");
              setNotice("");
              const parsed = contentSchema.safeParse(editor);
              if (!parsed.success) {
                setFields(parsed.error.flatten().fieldErrors);
                setError("Please check the highlighted fields.");
                return;
              }
              setBusy(true);
              setFields({});
              try {
                await adminRequest("/api/admin/content", {
                  method: "POST",
                  body: JSON.stringify({ ...parsed.data, id: editor.id }),
                });
                setEditor(null);
                setPreview(false);
                setNotice("Content saved successfully.");
                await load();
              } catch (e) {
                setError(e instanceof Error ? e.message : "Unable to save.");
              } finally {
                setBusy(false);
              }
            }}
          >
            <fieldset disabled={busy} className="admin-editor-grid">
              <div className="admin-editor-fields">
                <label>
                  Title
                  <input
                    value={editor.title}
                    maxLength={160}
                    required
                    onChange={(e) => update("title", e.target.value)}
                    aria-invalid={!!fields.title}
                  />
                  {fieldError("title")}
                </label>
                <div className="admin-form-row">
                  <label>
                    Category
                    {kind === "reel" ? (
                      <>
                        <input
                          list="reel-category-options"
                          value={editor.category}
                          onChange={(e) => update("category", e.target.value)}
                          maxLength={80}
                          required
                          aria-invalid={!!fields.category}
                          placeholder="e.g. Tech Reels or Restaurant Reels"
                        />
                        <datalist id="reel-category-options">
                          {categories.map((item) => <option key={item} value={item} />)}
                        </datalist>
                        <small>Choose a suggestion or type a new category.</small>
                      </>
                    ) : (
                    <select
                      value={editor.category}
                      onChange={(e) => update("category", e.target.value)}
                    >
                      {categories.map((item) => (
                        <option key={item}>{item}</option>
                      ))}
                    </select>
                    )}
                    {fieldError("category")}
                  </label>
                  <label>
                    Display order
                    <input
                      type="number"
                      min={0}
                      max={100000}
                      required
                      value={editor.order}
                      onChange={(e) => update("order", e.target.valueAsNumber)}
                    />
                    {fieldError("order")}
                  </label>
                </div>
                <label>
                  Description
                  <textarea
                    rows={3}
                    maxLength={2000}
                    value={editor.description}
                    onChange={(e) => update("description", e.target.value)}
                  />
                </label>
                <label>
                  Search keywords
                  <input maxLength={500} value={editor.keywords || ""} onChange={e => update("keywords", e.target.value)} placeholder="tech, restaurant, food, campus" />
                  <small>Add any keywords, separated by commas. Categories, titles, descriptions, and keywords are searchable.</small>
                </label>
                {kind === "gallery" ? (
                  <label>
                    Image description (alt text)
                    <input
                      required
                      maxLength={300}
                      value={editor.alt}
                      onChange={(e) => update("alt", e.target.value)}
                    />
                    <small>
                      Describe what is visible for people using screen readers.
                    </small>
                    {fieldError("alt")}
                  </label>
                ) : (
                  <>
                    <div className="admin-form-row">
                      <label>
                        Instagram handle
                        <input
                          required
                          value={editor.handle}
                          maxLength={80}
                          placeholder="@creator"
                          onChange={(e) => update("handle", e.target.value)}
                        />
                        {fieldError("handle")}
                      </label>
                      <label>
                        Follower label
                        <input
                          value={editor.followers}
                          maxLength={80}
                          placeholder="403k followers"
                          onChange={(e) => update("followers", e.target.value)}
                        />
                      </label>
                    </div>
                    <label>
                      Instagram profile URL
                      <input
                        type="url"
                        required
                        value={editor.instagramUrl}
                        placeholder="https://www.instagram.com/creator/"
                        onChange={(e) => update("instagramUrl", e.target.value)}
                      />
                      {fieldError("instagramUrl")}
                    </label>
                    <label className="admin-check">
                      <input
                        type="checkbox"
                        checked={editor.featured}
                        onChange={(e) => update("featured", e.target.checked)}
                      />{" "}
                      Featured on the home page
                    </label>
                  </>
                )}
                <label>
                  Visibility
                  <select
                    value={editor.published ? "published" : "draft"}
                    onChange={(e) =>
                      update("published", e.target.value === "published")
                    }
                  >
                    <option value="draft">Draft — only visible in admin</option>
                    <option value="published">
                      Published — visible on website
                    </option>
                  </select>
                </label>
              </div>
              <div className="admin-editor-media">
                <UploadField
                  label={kind === "reel" ? "Reel video" : "Gallery image"}
                  media={editor.media.url ? editor.media : null}
                  video={kind === "reel"}
                  onFile={(file) => {
                    void upload(file, "media");
                  }}
                />
                {fieldError("media")}
                {kind === "reel" && (
                  <>
                    <UploadField
                      label="Video thumbnail"
                      media={editor.thumbnail}
                      onFile={(file) => {
                        void upload(file, "thumbnail");
                      }}
                    />
                    {fieldError("thumbnail")}
                  </>
                )}
                <button
                  type="button"
                  className="admin-secondary"
                  onClick={() => setPreview(!preview)}
                >
                  <Eye size={17} />
                  {preview ? "Hide preview" : "Preview content"}
                </button>
                {preview && editor.media.url && (
                  <div className="admin-preview">
                    {kind === "reel" ? (
                      <video
                        src={editor.media.url}
                        poster={editor.thumbnail?.url}
                        controls
                        playsInline
                      />
                    ) : (
                      <img src={editor.media.url} alt={editor.alt} />
                    )}
                    <strong>{editor.title || "Untitled"}</strong>
                    <p>{editor.description}</p>
                  </div>
                )}
              </div>
            </fieldset>
            <div className="admin-form-footer">
              <p className="admin-muted">
                {editor.published
                  ? "Saving makes this item visible on your website."
                  : "Drafts stay private until you publish them."}
              </p>
              <button className="admin-primary" disabled={busy}>
                {busy
                  ? "Please wait…"
                  : editor.published
                    ? "Save and publish"
                    : "Save draft"}
              </button>
            </div>
          </form>
        </section>
      ) : (
        <>
          <div className="admin-toolbar">
            <label className="admin-search">
              <Search size={18} />
              <span className="sr-only">Search by title, category, or keywords</span>
              <input
                type="search"
                placeholder={kind === "reel" ? "Search school reels, institution reels…" : "Search title, category, keywords…"}
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setPage(1);
                }}
              />
            </label>
            <label>
              <span className="sr-only">Filter by category</span>
              <select
                value={category}
                onChange={(event) => {
                  setCategory(event.target.value);
                  setPage(1);
                }}
              >
                <option value="">All categories</option>
                {categories.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <span className="admin-muted">{result.total} items</span>
          </div>
          {loading ? (
            <div className="admin-empty" role="status">
              Loading your content…
            </div>
          ) : result.items.length ? (
            <div className="admin-content-grid">
              {result.items.map((item) => (
                <article className="admin-content-card" key={item.id}>
                  <div
                    className={`admin-card-media ${kind === "reel" ? "is-reel" : ""}`}
                  >
                    <img
                      src={item.thumbnail?.url || item.media.url}
                      alt={item.alt || item.title}
                      loading="lazy"
                    />
                    <span
                      className={`admin-badge ${item.published ? "is-published" : ""}`}
                    >
                      {item.published ? "Published" : "Draft"}
                    </span>
                  </div>
                  <div className="admin-card-body">
                    <p className="admin-eyebrow">
                      {item.category} · ORDER {item.order}
                    </p>
                    <h2>{item.title}</h2>
                    <p className="admin-muted">
                      {kind === "reel" ? item.handle : item.alt}
                    </p>
                    <div className="admin-card-actions">
                      <button
                        disabled={busy}
                        onClick={() => {
                          setEditor(item);
                          setFields({});
                          setError("");
                          setNotice("");
                        }}
                      >
                        <Pencil size={16} /> Edit
                      </button>
                      <button
                        disabled={busy}
                        aria-label={`Delete ${item.title}`}
                        onClick={async () => {
                          if (
                            !window.confirm(
                              `Delete “${item.title}”? This removes it from the website and cannot be undone.`,
                            )
                          )
                            return;
                          setBusy(true);
                          setError("");
                          try {
                            await adminRequest("/api/admin/content", {
                              method: "DELETE",
                              body: JSON.stringify({ id: item.id }),
                            });
                            setNotice("Content deleted.");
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
                {query || category
                  ? "No matching content"
                  : "A blank canvas, full of potential."}
              </h2>
              <p>
                {query || category
                  ? "Try another search or category."
                  : "Add your first item to bring this space to life."}
              </p>
              <button
                className="admin-secondary"
                onClick={() => {
                  void load();
                }}
              >
                Refresh list
              </button>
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
function UploadField({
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
      {media &&
        (video ? (
          <video src={media.url} controls preload="metadata" playsInline />
        ) : (
          <img src={media.url} alt="Current upload" />
        ))}
      <span>
        <Upload size={20} /> {media ? "Replace file" : "Choose file"}
      </span>
      <input
        type="file"
        accept={
          video
            ? "video/mp4,video/webm,video/quicktime"
            : "image/jpeg,image/png,image/webp,image/avif"
        }
        onChange={(event) => {
          onFile(event.target.files?.[0]);
          event.target.value = "";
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
