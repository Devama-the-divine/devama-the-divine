"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import ChunkedVideo from "./chunked-video";

interface HeroSlide {
  num: string;
  badge: string;
  badgeClass: string;
  title: string;
  subtitle: string;
  image: string;
  productName: string;
  byLabel: string;
  byHref: string;
  price: string;
  storyTop: string;
  storyBottom: string;
  ctaLabel: string;
  ctaHref: string;
  accentBg: string;
  accentText: string;
  accentGlyph: string;
}

const SLIDE_DURATION_MS = 7000;

interface HeroProps {
  initialImage: string;
}

export default function Hero({ initialImage }: HeroProps) {
  const slides: HeroSlide[] = [
    {
      num: "01",
      badge: "New In",
      badgeClass: "bg-gold text-maroon-dark",
      title: "RUDRAKSHA",
      subtitle: "The icon of sacred devotion, lab-certified for daily practice.",
      image: initialImage,
      productName: "5 Mukhi Rudraksha",
      byLabel: "By Devama The Divine",
      byHref: "/collections/rudraksha",
      price: "₹499",
      storyTop:
        "Sourced directly from authentic Himalayan harvests, each 5 Mukhi bead is individually examined for natural mukhi lines and botanical purity.",
      storyBottom:
        "Consecrated with traditional Vedic mantras before dispatch, bringing calm focus, grounding energy, and lasting clarity to your daily ritual.",
      ctaLabel: "Shop Rudraksha",
      ctaHref: "/products/5-mukhi-rudraksha",
      accentBg: "bg-terracotta",
      accentText: "text-cream",
      accentGlyph: "ॐ",
    },
    {
      num: "02",
      badge: "Certified",
      badgeClass: "bg-cream text-coal",
      title: "KARUNGALI",
      subtitle: "Natural South Indian ebony wood, shaped for balance and protection.",
      image:
        "https://devamathedivine.com/cdn/shop/collections/karungali-collection-flat-lay.png?v=1778511299&width=1600",
      productName: "Karungali Mala 108+1",
      byLabel: "By Devama The Divine",
      byHref: "/collections/karungali-ebony",
      price: "₹499",
      storyTop:
        "Crafted from genuine aged ebony heartwood, our Karungali mala carries a deep jet-black lustre with zero dyes, waxes, or synthetic finishes.",
      storyBottom:
        "Government-certified for authenticity and density, designed to be worn comfortably every day or used in quiet Japa meditation.",
      ctaLabel: "Shop Karungali",
      ctaHref: "/products/karungali-mala-original",
      accentBg: "bg-coal",
      accentText: "text-gold",
      accentGlyph: "✦",
    },
    {
      num: "03",
      badge: "Consecrated",
      badgeClass: "bg-maroon text-cream",
      title: "POTALI",
      subtitle: "Energised ritual kits curated for harmony, grace, and abundance.",
      image:
        "https://devamathedivine.com/cdn/shop/collections/devama-potli-collection.png?v=1778512012&width=1600",
      productName: "Energised Potali",
      byLabel: "By Devama The Divine",
      byHref: "/collections/energised-potali",
      price: "₹999",
      storyTop:
        "Thoughtfully assembled with sacred herbs, consecrated coins, and yantras sealed in hand-finished silk pouches ready for your altar.",
      storyBottom:
        "Includes step-by-step placement and care guidance so you can bring quiet intention into your home or workspace with confidence.",
      ctaLabel: "Shop Potali",
      ctaHref: "/collections/energised-potali",
      accentBg: "bg-gold-deep",
      accentText: "text-maroon-dark",
      accentGlyph: "◈",
    },
  ];

  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isVideoMode, setIsVideoMode] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  const slide = slides[active];

  useEffect(() => {
    if (isVideoMode) return;
    setProgress(0);
    const start = performance.now();

    const tick = (now: number) => {
      const pct = Math.min(100, ((now - start) / SLIDE_DURATION_MS) * 100);
      setProgress(pct);
      if (pct >= 100) {
        setActive((prev) => (prev + 1) % slides.length);
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    let rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [active, isVideoMode, slides.length]);

  return (
    <section className="relative h-[calc(100svh-32px)] min-h-[620px] max-h-[980px] w-full overflow-hidden bg-coal text-white">
      {/* ── Full-bleed Background Media ── */}
      {isVideoMode ? (
        <div className="absolute inset-0">
          <ChunkedVideo
            src="https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8"
            poster={slide.image}
            autoPlay
            muted={isMuted}
            loop
            controls={false}
            className="h-full w-full object-cover"
          />
        </div>
      ) : (
        slides.map((s, idx) => (
          <div
            key={s.num}
            className={`absolute inset-0 transition-opacity duration-700 ease-out ${
              idx === active ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
          >
            <Image
              src={s.image}
              alt={s.productName}
              fill
              priority={idx === 0}
              sizes="100vw"
              className={`object-cover object-center ${
                idx === active ? "kenburns" : ""
              }`}
            />
          </div>
        ))
      )}

      {/* Subtle cinematic scrims for clean readability */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/35" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/45 via-transparent to-black/50" />

      {/* ── Overlay Content Container ── */}
      <div className="relative z-10 mx-auto flex h-full max-w-[1600px] flex-col justify-end px-5 pb-6 pt-24 sm:px-8 lg:px-10 lg:pb-7">
        {/* Right-side Floating Product Spotlight Card (exact reference placement) */}
        <aside className="hidden lg:block lg:absolute lg:right-10 lg:top-[22%] lg:w-[270px] xl:right-14 xl:w-[290px]">
          <div className="flex items-start gap-3.5">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-lg font-semibold shadow-lg ${slide.accentBg} ${slide.accentText}`}
            >
              {slide.accentGlyph}
            </div>
            <div className="min-w-0 drop-shadow-[0_1px_10px_rgba(0,0,0,0.65)]">
              <p className="text-[13px] font-semibold tracking-tight text-white">
                {slide.productName}
              </p>
              <Link
                href={slide.byHref}
                className="block text-[11px] text-white/85 underline underline-offset-2 hover:text-gold"
              >
                {slide.byLabel}
              </Link>
              <p className="mt-0.5 text-[11px] font-medium text-white/90">
                {slide.price}
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-3 text-[12px] font-light leading-relaxed text-white/90 drop-shadow-[0_1px_10px_rgba(0,0,0,0.65)]">
            <p>{slide.storyTop}</p>
            <p>{slide.storyBottom}</p>
          </div>

          <div className="mt-5 flex items-center gap-2.5">
            <Link
              href={slide.ctaHref}
              className="inline-flex h-10 items-center justify-center rounded-lg border border-white/25 bg-white/25 px-6 text-[12px] font-medium text-white backdrop-blur-md transition-all hover:bg-white hover:text-coal"
            >
              {slide.ctaLabel}
            </Link>
          </div>
        </aside>

        {/* Bottom-Left Hero Display Title + Subtitle */}
        <div className="mb-7 max-w-3xl sm:mb-8">
          <div className="flex items-center gap-2.5">
            <span
              className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-semibold tracking-wide ${slide.badgeClass}`}
            >
              {slide.badge}
            </span>
            <button
              type="button"
              onClick={() => setIsVideoMode((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-black/35 px-3 py-1 text-[10px] font-medium tracking-wide text-white/90 backdrop-blur-md transition-colors hover:bg-white/20"
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isVideoMode ? "bg-gold animate-pulse" : "bg-white/70"
                }`}
              />
              {isVideoMode ? "Playing Ad · Photo" : "Watch Hero Ad"}
            </button>
          </div>

          <h1
            key={slide.title}
            className="mt-3 font-sans text-5xl font-light uppercase leading-[0.94] tracking-[-0.03em] text-white drop-shadow-[0_2px_20px_rgba(0,0,0,0.45)] sm:text-7xl lg:text-[88px] xl:text-[104px]"
          >
            {slide.title}
          </h1>

          <p className="mt-3 max-w-xl text-sm font-light text-white/90 drop-shadow-[0_1px_12px_rgba(0,0,0,0.6)] sm:text-base">
            {slide.subtitle}
          </p>

          {/* Mobile/Tablet CTA */}
          <div className="mt-5 flex flex-wrap items-center gap-2.5 lg:hidden">
            <Link
              href={slide.ctaHref}
              className="inline-flex h-10 items-center rounded-full bg-white px-5 text-xs font-semibold text-coal transition-colors hover:bg-gold hover:text-maroon-dark"
            >
              {slide.ctaLabel} · {slide.price}
            </Link>
            <Link
              href="/videos/watch"
              className="inline-flex h-10 items-center rounded-full border border-white/35 bg-black/35 px-5 text-xs font-medium text-white backdrop-blur-md"
            >
              Watch Stories
            </Link>
          </div>
        </div>

        {/* ── Bottom Full-Width 01 / 02 / 03 Progress Stepper ── */}
        <div className="flex items-end gap-4">
          <div className="grid flex-1 grid-cols-3 gap-3 sm:gap-5">
            {slides.map((s, idx) => {
              const isCurrent = idx === active;
              const isPast = idx < active;
              return (
                <button
                  key={s.num}
                  type="button"
                  onClick={() => {
                    setIsVideoMode(false);
                    setActive(idx);
                    setProgress(0);
                  }}
                  className="group text-left"
                  aria-label={`View slide ${s.num}: ${s.title}`}
                >
                  <span
                    className={`mb-2 block font-mono text-[10px] tracking-wider transition-colors sm:text-[11px] ${
                      isCurrent ? "text-white font-semibold" : "text-white/60 group-hover:text-white/90"
                    }`}
                  >
                    {s.num}
                  </span>
                  <div className="h-[2px] w-full overflow-hidden rounded-full bg-white/30">
                    <div
                      className="h-full bg-white transition-[width] duration-75 ease-linear"
                      style={{
                        width: isCurrent
                          ? isVideoMode
                            ? "100%"
                            : `${progress}%`
                          : isPast
                          ? "100%"
                          : "0%",
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Audio/Video mute indicator (subtle bars matching reference corner) */}
          {isVideoMode && (
            <button
              type="button"
              onClick={() => setIsMuted((m) => !m)}
              aria-label={isMuted ? "Unmute video" : "Mute video"}
              className="mb-[-2px] flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/30 bg-black/40 text-xs text-white backdrop-blur-md hover:bg-white/20"
            >
              {isMuted ? "🔇" : "🔊"}
            </button>
          )}
        </div>
      </div>

      {/* ── Floating Support Chat Bubble (bottom-right matching reference) ── */}
      <Link
        href="/pages/contact-us"
        aria-label="Contact support"
        className="fixed bottom-5 right-5 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-white text-coal shadow-[0_10px_30px_-8px_rgba(0,0,0,0.45)] transition-transform hover:scale-105 hover:bg-gold hover:text-maroon-dark sm:bottom-7 sm:right-7"
      >
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className="h-5 w-5"
          aria-hidden="true"
        >
          <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H9l-4.2 3.36A.5.5 0 0 1 4 18.97V5.5z" />
        </svg>
      </Link>
    </section>
  );
}
