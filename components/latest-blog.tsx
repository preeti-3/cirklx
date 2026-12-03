"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useRef, useState } from "react";
import { additionalPosts, latestPosts } from "@/lib/blog";
import { SectionTitle } from "./ui";

export function LatestBlog() {
  const rail = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(0);
  const cards = [...latestPosts, { ...latestPosts[0], image: "/figma/blog-5dce9.png" }, ...additionalPosts];
  const move = (direction: number) => {
    const element = rail.current;
    if (!element) return;
    const card = element.firstElementChild as HTMLElement;
    element.scrollBy({ left: direction * (card.offsetWidth + 18), behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  };
  return <section className="home-blog pb-20 pt-20 md:pb-[150px] md:pt-0">
    <div className="container-x">
      <SectionTitle className="mb-8 text-center md:mb-12">Our Latest <span className="serif">Blog</span></SectionTitle>
      <div className="relative">
      <button onClick={() => move(-1)} disabled={position < 0.01} aria-label="Previous blog post" className="absolute -left-12 top-[45%] hidden size-10 place-items-center rounded-full border border-black/10 disabled:opacity-30 xl:grid"><ChevronLeft size={18} /></button>
      <div ref={rail} onScroll={event => setPosition(event.currentTarget.scrollLeft / Math.max(1, event.currentTarget.scrollWidth - event.currentTarget.clientWidth))} className="rail flex gap-[18px] overflow-x-auto pb-2" tabIndex={0} role="region" aria-label="Latest blog posts">
        {cards.map((post, index) => <article key={`${post.slug}-${index}`} className="w-[85%] shrink-0 overflow-hidden rounded-[20px] bg-white sm:w-[calc(50%-9px)] lg:w-[calc((100%-54px)/4)]">
          <Link href={`/blog/${index === 3 ? latestPosts[0].slug : post.slug}`} tabIndex={-1} aria-hidden="true" className="relative block aspect-[260/227]"><Image src={post.image} alt="" fill sizes="(max-width: 640px) 85vw, 260px" className="object-cover" /></Link>
          <div className="p-4">
            <time className="rounded-full bg-black/5 px-3 py-1 text-xs text-black/60">{post.date}</time>
            <h3 className="mt-3 text-[18px] font-semibold leading-[1.4]">{post.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-black/55">{post.description}</p>
            <Link href={`/blog/${index === 3 ? latestPosts[0].slug : post.slug}`} className="relative mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold">Read More <ArrowRight size={16} /><span className="sr-only">: {post.title}</span></Link>
          </div>
        </article>)}
      </div>
      <button onClick={() => move(1)} disabled={position > 0.99} aria-label="Next blog post" className="absolute -right-12 top-[45%] hidden size-10 place-items-center rounded-full bg-white shadow-sm disabled:opacity-30 xl:grid"><ChevronRight size={18} /></button>
      </div>
      <div className="mt-5 flex justify-center gap-3 xl:hidden">
        <button onClick={() => move(-1)} disabled={position < 0.01} aria-label="Previous blog post" className="grid size-11 place-items-center rounded-full border border-black/10 disabled:opacity-30"><ChevronLeft /></button>
        <button onClick={() => move(1)} disabled={position > 0.99} aria-label="Next blog post" className="grid size-11 place-items-center rounded-full bg-white shadow-sm disabled:opacity-30"><ChevronRight /></button>
      </div>
    </div>
  </section>;
}
