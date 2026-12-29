import { pageMetadata } from "@/lib/seo";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { Cta, SectionTitle } from "@/components/ui";

export const metadata = pageMetadata("/events", "Event Marketing, Reels & PR", "Promote your event with CirklX: event marketing, on-ground social media coverage, highlight Reels and PR outreach.");

const services = [
  ["Event Marketing", "Plan a clear campaign around your event goals. We create promotional content, announcements, and social media updates that help the right people discover your event."],
  ["Event Reels & Social Media Coverage", "Capture the moments that tell the story of your event. Our on-ground team covers the venue, crowd, performances, speaker moments, sponsor activations, and attendee reactions based on your brief."],
  ["Event PR & Media Outreach", "Give local and relevant media a clear story to cover. We develop press material, share event details with relevant outlets, and coordinate follow-ups around announcements, interviews, or event highlights."],
] as const;
const stages = [
  ["Before the Event", "Build anticipation with announcements, promotional reels, registration campaigns, and press material."],
  ["On Event Day", "Capture the venue, people, performances, speakers, and brand moments as they happen."],
  ["After the Event", "Share highlight reels, recap films, and follow-up content that keeps the event visible."],
] as const;
const coverage = [
  ["b523c", "Political Campaigns & Road Shows"], ["8f40c", "Political Rallies & Public Meetings"],
  ["9dc8f", "Nasha Mukti (Drug-Free Awareness) Events"], ["d23db", "Social Awareness Programs"],
  ["cb719", "College & University Events"], ["b5a94", "Public Gatherings & Community Events"],
  ["402a9", "Cultural Programs & Youth Festivals"],
] as const;
const deliverables = [
  "Event highlight reels for Instagram and Facebook", "Instagram Stories and short clips for event-day updates",
  "Speaker, performer, and attendee clips for individual features", "Exhibitor and sponsor reels for partners who need dedicated content",
  "Recap films and edited highlights for post-event promotion",
];
const formats = [
  ["Dandiya Nights & Cultural Festivals", "Promote ticket bookings and capture performances, crowd energy, and the moments people want to share."],
  ["Business Carnivals & Networking Events", "Introduce participating businesses and capture conversations, founder bites, product demos, and networking moments."],
  ["Trade Fairs & Exhibitions", "Promote visitor registrations and exhibitor participation. Cover stall walkthroughs, product demos, buyer interactions, and sponsor features."],
  ["Corporate Events & Conferences", "Cover keynote sessions, speaker highlights, panel discussions, award moments, and event recaps for your brand channels."],
  ["Brand Launches & Inaugurations", "Build anticipation before opening day and capture the ribbon cutting, guest arrivals, product experience, and first reactions."],
  ["Concerts, College Fests & Community Events", "Promote the lineup and schedule, then capture performances, audience reactions, and behind-the-scenes moments."],
] as const;
const roles = [
  ["Event Organiser", "Plan event promotion, capture the full venue experience, and deliver recap content you can use for your next edition."],
  ["Exhibitor", "Promote your stall before the event and create focused coverage of your products, demos, and team during the fair."],
  ["Sponsor or Brand Partner", "Capture your branding, stall activity, stage mentions, and audience interactions in dedicated social clips."],
  ["Venue or Event Planner", "Showcase the setup, guest experience, and event highlights for your portfolio and future bookings."],
] as const;

function SplitSection({ label, children, dark = false }: { label: string; children: React.ReactNode; dark?: boolean }) {
  return <section data-theme={dark ? "dark" : "light"} className={dark ? "bg-[#15140f] text-white" : "bg-[#f4f2eb]"}>
    <div className="container-x grid gap-8 py-20 md:gap-14 md:py-[100px] lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-[60px]">
      <p className={`pt-3 text-sm uppercase tracking-wide md:text-lg ${dark ? "text-[#d6ff01]" : ""}`}>{label}</p>
      <div className="min-w-0">{children}</div>
    </div>
  </section>;
}

export default function EventsPage() {
  return <>
    <section data-theme="dark" className="relative flex min-h-[550px] items-center justify-center overflow-hidden bg-black px-5 pb-16 pt-40 text-center text-white">
      <Image src="/figma/events-v2/hero.png" alt="" fill priority sizes="100vw" className="object-cover opacity-55" />
      <div className="absolute inset-0 bg-black/45" />
      <div className="relative mx-auto max-w-[900px]">
        <span className="mb-5 inline-block rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs">✦ &nbsp; EVENTS</span>
        <h1 className="text-[42px] font-semibold leading-[1.05] tracking-tight md:text-[56px]">Event Marketing, <span className="serif text-[#d6ff01]">Reels<br className="hidden md:block" /> & PR</span></h1>
        <p className="mx-auto mt-6 max-w-[780px] text-sm leading-6 text-white/85 md:text-base">From dandiya nights and business carnivals to trade fairs and exhibitions, CirklX Agency helps you promote your event, cover it on the ground, and turn its best moments into content people can share.</p>
      </div>
    </section>
    <SplitSection label="What we do">
      <SectionTitle>How We Support <span className="serif">Your Event</span></SectionTitle>
      <p className="mt-5 leading-6">From the first announcement to the final recap, we bring event marketing, content coverage, and PR together around your goals.</p>
      <div className="mt-7 space-y-4">{services.map(([title, copy], index) => <article key={title} className="flex gap-6 rounded-2xl bg-white p-6 md:p-7"><span className="serif min-w-10 text-2xl">0{index + 1}</span><div><h3 className="text-xl font-semibold md:text-2xl">{title}</h3><p className="mt-3 leading-6">{copy}</p></div></article>)}</div>
    </SplitSection>
    <section data-theme="dark" className="bg-[#15140f] px-5 py-20 text-white md:py-[100px]"><div className="container-x text-center">
      <SectionTitle>From the First Announcement<br /><span className="serif text-[#d6ff01]">to the Final Recap</span></SectionTitle>
      <p className="mx-auto mt-6 max-w-[700px] leading-6 text-white/80">Every event has a different goal. For a dandiya night, it might be ticket bookings. For an exhibition, it might be visitor registrations, exhibitor enquiries, or sponsor visibility.</p>
      <div className="mt-10 grid gap-7 text-left md:grid-cols-3">{stages.map(([title, copy], index) => <article key={title} className="border-t border-white/20 pt-5"><span className="serif text-2xl text-[#d6ff01]">0{index + 1}</span><h3 className="mt-3 text-xl font-semibold md:text-2xl">{title}</h3><p className="mt-3 leading-6 text-white/80">{copy}</p></article>)}</div>
      <div className="mt-10"><Cta href="/contact?subject=Event%20marketing">Get a Plan for Your Event</Cta></div>
    </div></section>
    <section data-theme="light" className="overflow-hidden bg-[#f4f2eb] py-20 md:py-[100px]">
      <div className="container-x text-center"><SectionTitle>We Cover Every Event, <span className="serif">Big or Small</span></SectionTitle><p className="mx-auto mt-5 max-w-[710px] leading-6">On-ground content that captures the people, places, and energy that make your event memorable.</p></div>
      <div className="rail mt-10 flex snap-x gap-3 overflow-x-auto px-5 pb-2 md:gap-4">{coverage.map(([image, title]) => <article key={image} className="relative aspect-[250/340] w-[200px] shrink-0 snap-start overflow-hidden rounded-2xl bg-black md:w-[250px]"><Image src={`/figma/events-v2/${image}.png`} alt="" fill sizes="250px" className="object-cover" /><div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" /><h3 className="absolute inset-x-4 bottom-5 text-center text-base font-semibold leading-snug text-white md:text-lg">{title}</h3></article>)}</div>
    </section>
    <section data-theme="light" className="bg-[#f4f2eb] py-20 md:py-[100px]"><div className="container-x grid items-center gap-10 lg:grid-cols-[1fr_360px] lg:gap-16"><div><SectionTitle>On-Ground Event Reels &<br /><span className="serif">Social Media Coverage</span></SectionTitle><p className="mt-5 leading-6">Capture the moments that tell your event&apos;s story and turn them into useful content for your channels and partners.</p><ul className="mt-7 space-y-4">{deliverables.map(item => <li key={item} className="flex gap-3 leading-6"><ArrowUpRight className="mt-1 size-4 shrink-0" />{item}</li>)}</ul></div><div className="relative aspect-[360/460] overflow-hidden rounded-2xl"><Image src="/figma/events-v2/372d1.png" alt="On-ground event coverage" fill sizes="(max-width: 1023px) 100vw, 360px" className="object-cover" /></div></div></section>
    <section data-theme="light" className="bg-[#f4f2eb] py-20 md:py-[100px]"><div className="container-x grid items-center gap-10 lg:grid-cols-[360px_1fr] lg:gap-16"><div className="relative aspect-[360/430] overflow-hidden rounded-2xl"><Image src="/figma/events-v2/97990.png" alt="Event media outreach" fill sizes="(max-width: 1023px) 100vw, 360px" className="object-cover" /></div><div><SectionTitle>Event PR & <span className="serif">Media Outreach</span></SectionTitle><p className="mt-5 leading-6">Help local and relevant media understand why your event matters. We prepare press material, share useful event details, and coordinate follow-ups around announcements, interviews, and highlights.</p><ul className="mt-6 list-disc space-y-2 pl-5 leading-6"><li>Press notes and event announcements</li><li>Media outreach and interview coordination</li><li>Post-event highlights and follow-up material</li></ul><p className="mt-7 rounded-xl bg-white p-5 text-sm leading-6">Publication and interview decisions are made by the individual media outlets. Paid media placements, where requested and available, are scoped separately.</p></div></div></section>
    <SplitSection label="Every kind of event"><SectionTitle>Events We <span className="serif">Market & Cover</span></SectionTitle><div className="mt-7 grid gap-6 sm:grid-cols-2">{formats.map(([title, copy], index) => <article key={title} className="rounded-2xl bg-white p-7"><span className="serif text-2xl">0{index + 1}</span><h3 className="mt-4 text-xl font-semibold md:text-2xl">{title}</h3><p className="mt-4 leading-6">{copy}</p></article>)}</div></SplitSection>
    <SplitSection label="Built around your role" dark><SectionTitle>Support for Organisers,<br /><span className="serif text-[#d6ff01]">Exhibitors & Sponsors</span></SectionTitle><div className="mt-7">{roles.map(([title, copy]) => <div key={title} className="grid gap-3 border-b border-white/20 py-5 md:grid-cols-[240px_1fr] md:gap-8"><h3 className="text-xl font-semibold text-[#d6ff01] md:text-2xl">{title}</h3><p className="leading-6">{copy}</p></div>)}</div></SplitSection>
    <SplitSection label="Selected work"><SectionTitle>See How We <span className="serif">Cover Events</span></SectionTitle><p className="mt-5 leading-6">Explore our event reels, highlight films, and promotional creatives to see how CirklX captures the experience and presents it across social media.</p><div className="mt-7 grid gap-5 sm:grid-cols-3">{[1, 2, 3].map(number => <article key={number} className="rounded-2xl bg-[#15140f] p-6 text-white"><p className="text-sm text-[#d6ff01]">PROJECT 0{number}</p><h3 className="mt-5 text-2xl font-semibold">[Event Name]<br />[City]</h3><p className="mt-5">[Event type]</p><p className="mt-5">Scope<br />[Actual scope]</p><p className="mt-5">Deliverables<br />[Actual deliverables]</p><span className="mt-5 block text-[#d6ff01]">Watch the Reel ↗</span></article>)}</div><p className="mt-7 rounded-xl bg-white p-5 leading-6">Portfolio templates — add 3–6 real projects with the event name, city, actual scope, deliverables, and reel link. Only include verified results.</p></SplitSection>
  </>;
}
