import { Suspense } from "react";
import { publishedBlogs, publishedReviews } from "@/lib/public-editorial";
import { LatestBlog } from "./latest-blog";
import { TestimonialSlider } from "./testimonial-slider";
async function Reviews() {
  const items = await publishedReviews().catch(() => null);
  if (!items)
    return (
      <p className="py-12 text-center text-black/60">
        Reviews are temporarily unavailable.
      </p>
    );
  return <TestimonialSlider items={items} />;
}
async function Blogs() {
  const items = await publishedBlogs().catch(() => null);
  if (!items)
    return (
      <p className="py-12 text-center text-black/60">
        Articles are temporarily unavailable.
      </p>
    );
  return <LatestBlog items={items} />;
}
export function PublishedReviews() {
  return (
    <Suspense
      fallback={
        <p className="py-12 text-center" role="status">
          Loading reviews…
        </p>
      }
    >
      <Reviews />
    </Suspense>
  );
}
export function PublishedLatestBlog() {
  return (
    <Suspense
      fallback={
        <p className="py-12 text-center" role="status">
          Loading articles…
        </p>
      }
    >
      <Blogs />
    </Suspense>
  );
}
