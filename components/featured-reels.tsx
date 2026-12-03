"use client";

import Image from "next/image";
import { Pause, Play, Search, Volume2, VolumeX, X } from "lucide-react";
import { useRef, useState } from "react";
import { FaInstagram } from "react-icons/fa";

export type FeaturedReel = {
  id: number;
  video: string;
  poster: string;
  handle: string;
  followers: string;
  category?: string;
};
const instagramProfiles: Record<string, string> = {
  "@logicgpt": "https://www.instagram.com/logicgpt/",
  "@mr_techog": "https://www.instagram.com/mr_techog/",
  "@uditgpt": "https://www.instagram.com/uditgpt/",
  "@dr.himanshu_grover_": "https://www.instagram.com/dr.himanshu_grover_/",
  "@fit.niya": "https://www.instagram.com/fit.niya/",
  "@houseofbinti": "https://www.instagram.com/houseofbinti/",
};
const homeReels: FeaturedReel[] = [
  {
    id: 1,
    video: "/video1-opt.mp4",
    poster: "/thumb1.webp",
    handle: "@logicgpt",
    followers: "403k followers",
  },
  {
    id: 2,
    video: "/video2-opt.mp4",
    poster: "/thumb3.webp",
    handle: "@mr_techog",
    followers: "215k followers",
  },
  {
    id: 3,
    video: "/video3-opt.mp4",
    poster: "/thumb4.webp",
    handle: "@logicgpt",
    followers: "403k followers",
  },
  {
    id: 4,
    video: "/video4-opt.mp4",
    poster: "/thumb2.webp",
    handle: "@mr_techog",
    followers: "215k followers",
  },
  {
    id: 5,
    video: "/video5-opt.mp4",
    poster: "/thumb3.webp",
    handle: "@uditgpt",
    followers: "732k followers",
  },
  {
    id: 6,
    video: "/video6-opt.mp4",
    poster: "/thumb6.webp",
    handle: "@dr.himanshu_grover_",
    followers: "657k followers",
  },
  {
    id: 7,
    video: "/video7-opt.mp4",
    poster: "/thumb7.webp",
    handle: "@fit.niya",
    followers: "73.1k followers",
  },
  {
    id: 8,
    video: "/video8-opt.mp4",
    poster: "/thumb5.webp",
    handle: "@dr.himanshu_grover_",
    followers: "657k followers",
  },
  {
    id: 9,
    video: "/video9-opt.mp4",
    poster: "/thumb9.webp",
    handle: "@houseofbinti",
    followers: "23.6k followers",
  },
  {
    id: 10,
    video: "/video10-opt.mp4",
    poster: "/thumb8.webp",
    handle: "@fit.niya",
    followers: "73.1k followers",
  },
];

function ReelCard({
  reel,
  onPlaybackChange,
}: {
  reel: FeaturedReel;
  onPlaybackChange?: (playing: boolean) => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);

  const togglePlay = async () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) await video.play().catch(() => undefined);
    else video.pause();
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
  };

  const playOnHover = () => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches)
      return;
    const video = videoRef.current;
    if (video?.paused) void video.play().catch(() => undefined);
  };

  const pauseOnLeave = () => videoRef.current?.pause();

  return (
    <article
      onMouseEnter={playOnHover}
      onMouseLeave={pauseOnLeave}
      className={`group relative aspect-9/16 w-[calc((100vw-48px)/2)] min-w-[calc((100vw-48px)/2)] max-w-47.5 overflow-hidden rounded-[10px] bg-black sm:w-68.5 sm:min-w-68.5 sm:max-w-none sm:rounded-[20px]`}
    >
      <Image
        src={reel.poster}
        alt={`${reel.handle} featured reel`}
        fill
        sizes="(max-width: 640px) 45vw, 280px"
        className={`object-cover transition-opacity ${playing ? "opacity-0" : "opacity-100"}`}
      />
      <video
        ref={videoRef}
        src={reel.video}
        poster={reel.poster}
        preload="none"
        loop
        muted
        playsInline
        onPlay={() => {
          setPlaying(true);
          onPlaybackChange?.(true);
        }}
        onPause={() => {
          setPlaying(false);
          onPlaybackChange?.(false);
        }}
        className="absolute inset-0 h-full w-full object-cover"
        aria-label={`${reel.handle} featured video`}
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/75" />
      <button
        type="button"
        onClick={togglePlay}
        aria-label={playing ? "Pause featured reel" : "Play featured reel"}
        className={`absolute left-1/2 top-1/2 z-10 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#9b7868]/85 text-white transition hover:scale-105 md:size-14 ${playing ? "lg:opacity-0 group-hover:opacity-100 group-focus-within:opacity-100" : "opacity-100"}`}
      >
        {playing ? (
          <Pause size={20} fill="currentColor" />
        ) : (
          <Play className="translate-x-px" size={20} fill="currentColor" />
        )}
      </button>
      {playing && (
        <button
          type="button"
          onClick={toggleMute}
          aria-label={muted ? "Unmute featured reel" : "Mute featured reel"}
          className="absolute right-3 top-3 z-10 grid size-9 place-items-center rounded-full bg-black/45 text-white"
        >
          {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
        </button>
      )}
      <a
        href={instagramProfiles[reel.handle]}
        target="_blank"
        rel="noreferrer"
        aria-label={`Open ${reel.handle} on Instagram`}
        className="absolute inset-x-3 bottom-3 z-10 flex items-center gap-2 rounded-lg text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
      >
        <span className="grid size-7 shrink-0 place-items-center rounded-[7px] bg-gradient-to-br from-[#ffd267] via-[#eb3d83] to-[#6848d7]">
          <FaInstagram size={17} />
        </span>
        <span className="min-w-0 leading-tight">
          <strong className="block truncate text-xs">{reel.handle}</strong>
          <span className="block text-[10px] text-white/65">
            {reel.followers}
          </span>
        </span>
      </a>
    </article>
  );
}

export function FeaturedReels({
  items = homeReels,
}: {
  items?: FeaturedReel[];
}) {
  const isHomeRail = items === homeReels;
  const [playingCount, setPlayingCount] = useState(0);
  const [filter, setFilter] = useState("All Reels");
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const categories = [
    "All Reels",
    "School Reels",
    "Wedding Reels",
    "Office Reels",
    "Institution Reels",
    "College Reels",
  ];
  const categoryFor = (reel: FeaturedReel) =>
    reel.category ??
    (
      {
        1: "School Reels",
        2: "School Reels",
        3: "Institution Reels",
        4: "College Reels",
        5: "Office Reels",
        6: "Wedding Reels",
        7: "Office Reels",
        8: "Wedding Reels",
        9: "College Reels",
        10: "Institution Reels",
      } as Record<number, string>
    )[reel.id];
  const visibleItems = items.filter(
    (reel) =>
      (filter === "All Reels" || categoryFor(reel) === filter) &&
      (!query ||
        `${reel.handle} ${categoryFor(reel)}`
          .toLowerCase()
          .includes(query.toLowerCase())),
  );
  const showFilteredResults = filter !== "All Reels" || query.trim().length > 0;
  const handlePlaybackChange = (isPlaying: boolean) =>
    setPlayingCount((count) => Math.max(0, count + (isPlaying ? 1 : -1)));

  if (!isHomeRail)
    return (
      <div className="rail flex gap-3 overflow-x-auto px-5 pb-2 md:gap-5 md:px-0 lg:grid lg:grid-cols-4 lg:overflow-visible">
        {items.map((reel) => (
          <ReelCard key={reel.id} reel={reel} />
        ))}
      </div>
    );

  return (
    <>
      <div className="relative mx-auto mb-8 flex max-w-[650px] flex-wrap items-center justify-center gap-2 px-4 md:mb-[50px] md:max-w-max md:gap-3">
        {categories.slice(0, 4).map((label) => (
          <button
            key={label}
            type="button"
            onClick={() => setFilter(label)}
            className={`min-h-8 shrink-0 rounded-full border px-3 text-[11px] font-medium shadow-[0_0_26px_rgba(214,255,1,.08)] transition md:min-h-[45px] md:px-[23px] md:text-base md:font-semibold ${filter === label ? "border-[#15140f] bg-[#d6ff01] text-[#15140f]" : "border-[#15140f]/10 text-[#15140f]/70 hover:border-[#15140f]/30"}`}
          >
            {label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setSearchOpen((open) => !open)}
          aria-label={searchOpen ? "Close reel search" : "Search reels"}
          aria-expanded={searchOpen}
          className="grid size-9 place-items-center rounded-full border border-[#15140f]/10 bg-white/40 md:size-[45px]"
        >
          <Search size={18} />
        </button>
        {searchOpen && (
          <div className="absolute left-1/2 top-[-20%] z-20 mt-2 w-[min(100%,calc(100vw-40px))] -translate-x-1/2 overflow-hidden rounded-[18px] bg-white shadow-[0_14px_36px_rgba(0,0,0,.14)]">
            <label className="flex min-h-11 w-full items-center gap-2 rounded-full border border-[#d6ff01]/35 bg-white px-3 shadow-[0_0_18px_rgba(214,255,1,.16)]">
              <Search size={16} className="shrink-0 text-black/40" />
              <input
                autoFocus
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                type="search"
                placeholder="Reels"
                aria-label="Search reels"
                className="w-full bg-transparent text-xs text-[#15140f] focus-visible:outline-none outline-none placeholder:text-[#15140f]/65"
              />
              <X
                size={16}
                className="shrink-0 text-black/40 cursor-pointer"
                onClick={() => setSearchOpen(false)}
              />
            </label>
            <div className="px-4 pb-2">
              {categories.slice(1).map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => {
                    setFilter(category);
                    setSearchOpen(false);
                    setQuery("");
                  }}
                  className="flex min-h-[33px] w-full items-center gap-2 border-t border-black/[.06] text-left text-[11px] text-[#4b4a55] hover:text-black"
                >
                  <Search size={13} className="shrink-0 text-black/30" />
                  {category}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      {visibleItems.length === 0 ? (
        <p className="py-12 text-center text-sm text-black/55">
          No reels match your search.
        </p>
      ) : showFilteredResults ? (
        <div
          className="flex gap-[21px] overflow-x-auto px-5 pb-2 sm:flex-wrap sm:justify-center sm:overflow-visible"
          role="region"
          aria-label="Filtered reels"
        >
          {visibleItems.map((reel) => (
            <ReelCard key={reel.id} reel={reel} />
          ))}
        </div>
      ) : (
        <div
          className={`continuous-slider touch-slider ${playingCount ? "is-paused" : ""}`}
          role="region"
          aria-label="Featured reels — swipe to browse"
          tabIndex={0}
        >
          <div className="continuous-track continuous-track--reels">
            {[0, 1].map((copy) => (
              <div
                className="continuous-group gap-[21px] pr-[21px]"
                key={copy}
                data-copy={copy}
              >
                {visibleItems.map((reel) => (
                  <ReelCard
                    key={`${copy}-${reel.id}`}
                    reel={reel}
                    onPlaybackChange={handlePlaybackChange}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
