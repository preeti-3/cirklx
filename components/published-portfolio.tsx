import { Suspense } from "react";
import { FeaturedReels } from "./featured-reels";
import { GraphicsShowcase } from "./graphics-showcase";
import { MediaRail } from "./media-rail";
import Image from "next/image";
import { publishedContent } from "@/lib/public-content";
function Message({ children }: { children: React.ReactNode }) {
  return (
    <p className="px-5 py-12 text-center text-sm text-black/60" role="status">
      {children}
    </p>
  );
}
async function ReelContent({ featured }: { featured: boolean }) {
  const items = await publishedContent("reel", undefined, featured).catch(
    () => null,
  );
  if (!items)
    return (
      <Message>
        Reels are temporarily unavailable. Please try again later.
      </Message>
    );
  if (!items.length) return <Message>New reels are coming soon.</Message>;
  return (
    <FeaturedReels
      items={items.map((item) => ({
        id: item.id,
        video: item.media.url,
        poster: item.thumbnail!.url,
        handle: item.handle,
        followers: item.followers,
        instagramUrl: item.instagramUrl,
        category: item.category,
        title: item.title,
        description: item.description,
        keywords: item.keywords,
      }))}
    />
  );
}
export function PublishedReels({ featured = false }: { featured?: boolean }) {
  return (
    <Suspense fallback={<Message>Loading reels…</Message>}>
      <ReelContent featured={featured} />
    </Suspense>
  );
}
async function GalleryContent({
  category,
  showViewAll,
}: {
  category: string;
  showViewAll: boolean;
}) {
  const items = await publishedContent("gallery", category).catch(() => null);
  if (!items)
    return (
      <Message>
        Gallery is temporarily unavailable. Please try again later.
      </Message>
    );
  if (!items.length) return <Message>New work is coming soon.</Message>;
  if (category === "Graphics")
    return <GraphicsShowcase items={items} showViewAll={showViewAll} />;
  if (category === "Product")
    return (
      <MediaRail
        kind="product"
        controls={false}
        items={items.map((item) => ({
          src: item.media.url,
          alt: item.alt,
          label: item.title,
        }))}
      />
    );
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
      {items.map((item) => (
        <div
          key={item.id}
          className="relative aspect-[1.44] overflow-hidden rounded-2xl"
        >
          <Image
            src={item.media.url}
            alt={item.alt}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 50vw, 33vw"
          />
          <span className="absolute bottom-2 left-2 rounded-full bg-[#d6ff01] px-2 py-1 text-[8px] font-semibold sm:bottom-3 sm:left-3 sm:px-3 sm:text-[10px]">
            {item.title}
          </span>
        </div>
      ))}
    </div>
  );
}
export function PublishedGallery({
  category = "Graphics",
  showViewAll = true,
}: {
  category?: string;
  showViewAll?: boolean;
}) {
  return (
    <Suspense fallback={<Message>Loading gallery…</Message>}>
      <GalleryContent category={category} showViewAll={showViewAll} />
    </Suspense>
  );
}
