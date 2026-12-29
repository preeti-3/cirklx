import type { Metadata } from "next";
import { Instrument_Serif, Inter } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SiteChrome } from "@/components/site-chrome";
import { jsonLd, siteDescription, siteName, siteUrl } from "@/lib/seo";

const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const serif = Instrument_Serif({ subsets: ["latin"], variable: "--font-serif", weight: "400", style: ["normal", "italic"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: siteName,
  title: { default: "CirklX | Social Media Marketing Agency", template: "%s | CirklX" },
  description: siteDescription,
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.png", sizes: "48x48", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  openGraph: { title: siteName, description: siteDescription, siteName, type: "website", images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "CirklX - Social Media & Creative Agency" }] },
  twitter: { card: "summary_large_image", title: siteName, description: siteDescription, images: ["/opengraph-image"] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable}`}>
      <body className="font-sans antialiased">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd({
          "@context": "https://schema.org",
          "@graph": [
            { "@type": "Organization", "@id": siteUrl + "/#organization", name: siteName, url: siteUrl, logo: siteUrl + "/brand-icon.png", description: siteDescription, sameAs: ["https://www.instagram.com/cirklx.agency/", "https://www.facebook.com/cirklxagency/"] },
            { "@type": "WebSite", "@id": siteUrl + "/#website", name: siteName, url: siteUrl, publisher: { "@id": siteUrl + "/#organization" } },
          ],
        }) }} />
        <SiteChrome header={<SiteHeader />} footer={<SiteFooter />}>{children}</SiteChrome>
      </body>
    </html>
  );
}
