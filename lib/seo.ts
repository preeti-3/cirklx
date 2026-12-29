import type { Metadata } from "next";

// Set SITE_URL when moving the site to its production domain.
export const siteUrl = new URL(
  process.env.SITE_URL || "https://papaya-maamoul-bd89e6.netlify.app",
).origin;
export const siteName = "CirklX";
export const siteDescription =
  "CirklX helps brands and creators grow with social media marketing, Reels, video editing, content production and brand design.";

export function pageMetadata(path: string, title: string, description: string): Metadata {
  const fullTitle = path === "/" ? `${siteName} | ${title}` : `${title} | ${siteName}`;
  return {
    title: path === "/" ? { absolute: fullTitle } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: fullTitle,
      description,
      url: path,
      siteName,
      locale: "en_US",
      type: "website",
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "CirklX — Social Media & Creative Agency" }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: ["/opengraph-image"],
    },
  };
}

// Escape CMS text before embedding JSON in HTML script elements.
export function jsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
