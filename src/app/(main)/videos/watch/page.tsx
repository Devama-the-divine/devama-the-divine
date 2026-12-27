"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import ChunkedVideo from "@/components/chunked-video";
import { inr } from "@/lib/format";

interface VideoItem {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  streamUrl: string;
  poster: string;
  duration: string;
  channel: string;
  relatedProducts: {
    title: string;
    price: number;
    image: string;
    handle: string;
  }[];
}

const PLAYLIST: VideoItem[] = [
  {
    id: "rudraksha-meditation",
    title: "How to Meditate with a 5 Mukhi Rudraksha Mala",
    shortTitle: "5 Mukhi Rudraksha Guide",
    description:
      "A calm walkthrough on holding, counting, and activating your 5 Mukhi Rudraksha beads during morning Japa meditation.",
    streamUrl: "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8",
    poster: "/login-bg-hd-notext.jpg",
    duration: "10:24",
    channel: "Devama The Divine",
    relatedProducts: [
      {
        title: "5 Mukhi Rudraksha Mala (108+1 Beads)",
        price: 1499,
        image:
          "https://devamathedivine.com/cdn/shop/files/1_722ae3a9-a9ae-48f7-9fc2-9f8188f1864d.png?width=400",
        handle: "5-mukhi-rudraksha",
      },
      {
        title: "Kuber Dhan Prapti Potli",
        price: 999,
        image:
          "https://devamathedivine.com/cdn/shop/files/3_1ca42fee-84ed-4fda-891d-9ff2d36fb6c2.png?width=400",
        handle: "kuber-potali",
      },
    ],
  },
  {
    id: "karungali-demo",
    title: "Karungali Ebony Wood: Density & Authenticity Test",
    shortTitle: "Karungali Authenticity Test",
    description:
      "Watch our water density sink test and inspect the natural jet-black grain of genuine South Indian Karungali ebony wood.",
    streamUrl:
      "https://demo.unified-streaming.com/k8s/features/stable/video/tears-of-steel/tears-of-steel.ism/.m3u8",
    poster: "/login-scene-left.jpg",
    duration: "08:15",
    channel: "Devama The Divine",
    relatedProducts: [
      {
        title: "Original Karungali Mala 8mm",
        price: 1899,
        image:
          "https://devamathedivine.com/cdn/shop/collections/gemstone-bracelet-collection-devama.png?width=400",
        handle: "karungali-mala-original",
      },
    ],
  },
  {
    id: "kuber-potli",
    title: "Placing the Kuber Potli: North-East Direction Ritual",
    shortTitle: "Kuber Potli Setup",
    description:
      "Step-by-step guidance on unwrapping your energized Kuber potli, lighting the diya, and placing the sacred items for daily harmony.",
    streamUrl: "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8",
    poster: "/craft-ganesha-yantra.jpg",
    duration: "12:40",
    channel: "Devama The Divine",
    relatedProducts: [
      {
        title: "Kuber Poojan Potli with Yantra",
        price: 999,
        image:
          "https://devamathedivine.com/cdn/shop/collections/devama-potli-collection.png?width=400",
        handle: "kuber-potali",
      },
    ],
  },
  {
    id: "ganesha-yantra",
    title: "Daily Ritual Care for Sacred Yantras & Malas",
    shortTitle: "Care & Energisation",
    description:
      "Simple weekly cleaning, storage, and mantra care guidance to keep your sacred pieces in good condition for years.",
    streamUrl: "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8",
    poster: "/contact-ganesha-crimson.jpg",
    duration: "06:18",
    channel: "Devama The Divine",
    relatedProducts: [
      {
        title: "5 Mukhi Rudraksha Mala",
        price: 1499,
        image:
          "https://devamathedivine.com/cdn/shop/files/1_722ae3a9-a9ae-48f7-9fc2-9f8188f1864d.png?width=400",
        handle: "5-mukhi-rudraksha",
      },
    ],
  },
];

export default function WatchPage() {
  const [currentVideo, setCurrentVideo] = useState<VideoItem>(PLAYLIST[0]);
  const [showMore, setShowMore] = useState(false);

  const others = PLAYLIST.filter((v) => v.id !== currentVideo.id);

  return (
    <main className="min-h-screen bg-cream py-8 sm:py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Dark Cinema Player Shell matching reference */}
        <section className="overflow-hidden rounded-3xl bg-[#0e1015] p-5 text-white shadow-[0_30px_80px_-28px_rgba(14,16,21,0.55)] sm:p-8 lg:p-10">
          {/* Header */}
          <header className="mb-6">
            <h1 className="font-sans text-2xl font-bold uppercase tracking-tight text-white sm:text-3xl lg:text-4xl">
              {currentVideo.title}
            </h1>
            <p className="mt-2 flex items-center gap-2 text-xs text-white/70">
              <span className="h-2.5 w-2.5 rounded-full bg-gold" aria-hidden="true" />
              <span>{currentVideo.channel}</span>
              <span className="text-white/40">·</span>
              <span>{currentVideo.duration}</span>
            </p>
          </header>

          {/* Main Grid: Player + Other Videos sidebar */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_250px] lg:items-start">
            {/* Left: Main Video Stage */}
            <div>
              <div className="relative overflow-hidden rounded-2xl bg-black">
                <ChunkedVideo
                  key={currentVideo.id}
                  src={currentVideo.streamUrl}
                  poster={currentVideo.poster}
                />
              </div>

              {/* Clean light-cream description / control strip below player */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-cream-card px-5 py-3.5 text-ink">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-ink sm:text-sm">
                    Now playing · {currentVideo.shortTitle}
                  </p>
                  <p className="mt-0.5 text-[11px] text-clay">
                    Duration {currentVideo.duration} · {currentVideo.channel}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowMore((v) => !v)}
                  className="shrink-0 rounded-full bg-coal px-4 py-1.5 text-[11px] font-semibold text-cream transition-colors hover:bg-maroon"
                >
                  {showMore ? "Hide details" : "More details"}
                </button>
              </div>

              {/* Expandable description + featured pieces */}
              {showMore && (
                <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-5">
                  <p className="text-sm leading-relaxed text-white/80">
                    {currentVideo.description}
                  </p>
                  {currentVideo.relatedProducts.length > 0 && (
                    <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {currentVideo.relatedProducts.map((prod) => (
                        <Link
                          key={prod.handle}
                          href={`/products/${prod.handle}`}
                          className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-2.5 transition-colors hover:border-gold/50 hover:bg-white/10"
                        >
                          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-black/30">
                            <Image
                              src={prod.image}
                              alt={prod.title}
                              fill
                              sizes="48px"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-semibold text-white">
                              {prod.title}
                            </p>
                            <p className="text-[11px] text-gold">
                              {inr(prod.price)}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Subtle MORE toggle centered like reference */}
              <div className="mt-5 flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowMore((v) => !v)}
                  className="flex flex-col items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/60 transition-colors hover:text-white"
                >
                  <span>{showMore ? "Less" : "More"}</span>
                  <span
                    className={`transition-transform ${showMore ? "rotate-180" : ""}`}
                    aria-hidden="true"
                  >
                    ⌄
                  </span>
                </button>
              </div>
            </div>

            {/* Right: Other Videos Stacked Cards */}
            <aside>
              <div className="mb-3 rounded-lg bg-white px-3 py-2 text-xs font-bold text-[#0e1015]">
                Other Videos
              </div>
              <div className="space-y-3">
                {others.map((video) => (
                  <button
                    key={video.id}
                    type="button"
                    onClick={() => {
                      setCurrentVideo(video);
                      setShowMore(false);
                    }}
                    className="group relative block aspect-[16/10] w-full overflow-hidden rounded-xl bg-black text-left"
                  >
                    <Image
                      src={video.poster}
                      alt={video.shortTitle}
                      fill
                      sizes="250px"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/15" />

                    {/* Centered white play circle */}
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#0e1015] shadow-md transition-transform group-hover:scale-110">
                        <svg viewBox="0 0 24 24" fill="currentColor" className="ml-0.5 h-3.5 w-3.5" aria-hidden="true">
                          <path d="M8 5v14l11-7z" />
                        </svg>
                      </span>
                    </span>

                    <div className="absolute inset-x-0 bottom-0 p-2.5">
                      <p className="line-clamp-1 text-[11px] font-bold uppercase tracking-wide text-white">
                        {video.shortTitle}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-[10px] text-white/75">
                        <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" />
                        <span>{video.duration}</span>
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </aside>
          </div>
        </section>
      </div>
    </main>
  );
}
