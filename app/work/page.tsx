import { pageMetadata } from "@/lib/seo";
import { PublishedReels, PublishedGallery } from "@/components/published-portfolio";
import { GrowthImpact } from "@/components/growth-impact";
import { PageHero, SectionTitle } from "@/components/ui";

// Database-backed sections must not connect to Atlas during the build.
export const dynamic = "force-dynamic";

export const metadata = pageMetadata("/work", "Our Work & Creative Portfolio", "Explore the CirklX portfolio of Reels, social media campaigns, product visuals, graphics and brand identity projects.");
const stats = [
  ["5M+", "Total views for clients"],
  ["2.5K+", "Videos & creatives delivered"],
  ["100+", "Brands & creators served"],
];
export default function WorkPage() {
  return (
    <>
      <PageHero
        title="We've generated value"
        accent="for our clients"
        description="Your brand deserves content that performs. Here's a selection of work created for ambitious local brands and creators."
      />
      <section className="bg-[#f4f2ed] py-16">
        <div className="container-x grid gap-8 text-center md:grid-cols-3">
          {stats.map(([n, l]) => (
            <div
              key={n}
              className="border-b border-black/10 pb-7 last:border-0 md:border-b-0 md:border-r md:last:border-r-0"
            >
              <strong className="serif text-5xl">{n}</strong>
              <p className="mt-3 text-sm text-black/55">{l}</p>
            </div>
          ))}
        </div>
      </section>
      <WorkSection title="Featured" accent="Reels" fullBleed>
        <PublishedReels />
      </WorkSection>
      <WorkSection title="Graphics" fullBleed>
        <PublishedGallery showViewAll={false} />
      </WorkSection>
      <WorkSection
        title="Product"
        subtitle="Stunning product visuals that convert"
        fullBleed
      >
        <PublishedGallery category="Product" />
      </WorkSection>
      <WorkSection
        title="Branding"
        subtitle="Complete identity systems built to scale"
      >
        <PublishedGallery category="Branding" />
      </WorkSection>
      <GrowthImpact />
    </>
  );
}
function WorkSection({
  title,
  accent,
  subtitle,
  children,
  fullBleed = false,
}: {
  title: string;
  accent?: string;
  subtitle?: string;
  children: React.ReactNode;
  fullBleed?: boolean;
}) {
  return (
    <section className="overflow-hidden bg-[#f4f2ed] pb-24">
      <div className="container-x">
        <SectionTitle className="text-center">
          {title} {accent && <span className="serif">{accent}</span>}
        </SectionTitle>
        {subtitle && (
          <p className="mt-3 text-center text-[11px] text-black/45">
            {subtitle}
          </p>
        )}
      </div>
      <div className={`mt-12 ${fullBleed ? "w-full" : "container-x"}`}>
        {children}
      </div>
    </section>
  );
}
