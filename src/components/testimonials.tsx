"use client";

import { useState } from "react";
import type { Review } from "@/lib/types";

export default function Testimonials({ reviews }: { reviews: Review[] }) {
  const [active, setActive] = useState(0);

  if (reviews.length === 0) return null;

  const current = reviews[active % reviews.length];
  const initial = (current.title || "D").trim().charAt(0).toUpperCase();

  const prev = () => setActive((i) => (i - 1 + reviews.length) % reviews.length);
  const next = () => setActive((i) => (i + 1) % reviews.length);

  return (
    <section className="relative flex min-h-[540px] w-full items-center justify-center overflow-hidden bg-terracotta px-4 py-20 text-cream sm:min-h-[640px] sm:px-6 sm:py-28">
      {/* Subtle warm editorial vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,244,230,0.08)_0%,rgba(90,30,25,0.28)_100%)]"
      />

      {/* ── Giant Poster Typography Background ("reviews") ── */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 select-none overflow-hidden"
      >
        {/* Top Row: r  e  v */}
        <div className="absolute -top-8 left-1/2 flex -translate-x-1/2 items-center gap-6 sm:-top-14 sm:gap-14">
          {/* "r" with opening quotes */}
          <span className="relative -rotate-12 font-sans text-[190px] font-black leading-none text-cream-card sm:text-[290px] lg:text-[350px]">
            r
            <span className="absolute bottom-[18%] left-[12%] font-serif text-5xl font-black text-terracotta sm:text-7xl lg:text-8xl">
              &ldquo;
            </span>
          </span>

          {/* "e" */}
          <span className="rotate-6 font-sans text-[210px] font-black leading-none text-cream-card sm:text-[310px] lg:text-[370px]">
            e
          </span>

          {/* "v" with #review tag */}
          <span className="relative -rotate-12 font-sans text-[190px] font-black leading-none text-cream-card sm:text-[290px] lg:text-[350px]">
            v
            <span className="absolute right-[10%] top-[24%] rotate-[58deg] font-sans text-sm font-extrabold tracking-tight text-terracotta sm:text-2xl lg:text-3xl">
              #review
            </span>
          </span>
        </div>

        {/* Bottom Row: i  e  w  s */}
        <div className="absolute -bottom-10 left-1/2 flex -translate-x-1/2 items-end gap-4 sm:-bottom-16 sm:gap-12">
          {/* "i" stem with #testimonial */}
          <div className="relative flex flex-col items-center gap-2 -rotate-6">
            <span className="h-14 w-14 rounded-full bg-cream-card sm:h-24 sm:w-24" />
            <div className="relative flex h-40 w-14 items-center justify-center bg-cream-card sm:h-64 sm:w-24">
              <span className="-rotate-90 whitespace-nowrap font-sans text-xs font-extrabold tracking-tight text-terracotta sm:text-lg lg:text-xl">
                #testimonial
              </span>
            </div>
          </div>

          {/* #devama sticker pill */}
          <span className="mb-8 hidden -rotate-6 rounded bg-cream-card px-4 py-2 font-sans text-base font-extrabold tracking-tight text-terracotta shadow-sm sm:inline-block lg:text-xl">
            #devama
          </span>

          {/* "e" */}
          <span className="rotate-12 font-sans text-[200px] font-black leading-none text-cream-card sm:text-[290px] lg:text-[350px]">
            e
          </span>

          {/* "s" with closing quotes */}
          <span className="relative -rotate-12 font-sans text-[190px] font-black leading-none text-cream-card sm:text-[280px] lg:text-[340px]">
            s
            <span className="absolute right-[18%] top-[20%] font-serif text-5xl font-black text-terracotta sm:text-7xl lg:text-8xl">
              &rdquo;
            </span>
          </span>
        </div>
      </div>

      {/* ── Center Floating Review Card ── */}
      <div className="relative z-10 flex w-full max-w-[600px] flex-col items-center">
        <article
          key={`${current.title}-${active}`}
          className="w-full rounded-2xl bg-cream-card p-6 text-ink shadow-[0_32px_70px_-14px_rgba(22,18,16,0.58)] transition-all duration-300 sm:p-8"
        >
          <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-maroon text-sm font-semibold text-cream shadow-xs sm:h-12 sm:w-12 sm:text-base">
              {initial}
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="font-sans text-sm font-semibold text-ink sm:text-[15px]">
                {current.title}
              </h3>
              <p
                aria-label="5 out of 5 stars"
                className="mt-0.5 text-sm leading-none tracking-[0.12em] text-gold-deep"
              >
                ★★★★★
              </p>
              <p className="mt-3 font-sans text-[13px] font-normal leading-relaxed text-ink/85 sm:text-sm">
                {current.quote}
              </p>
            </div>
          </div>
        </article>

        {/* Minimal pagination controls */}
        {reviews.length > 1 && (
          <div className="mt-6 flex items-center gap-3 rounded-full border border-cream/25 bg-coal/55 px-3 py-1.5 backdrop-blur-md">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous review"
              className="flex h-7 w-7 items-center justify-center rounded-full text-cream/85 transition-colors hover:bg-cream/15 hover:text-cream"
            >
              ‹
            </button>
            <div className="flex items-center gap-1.5">
              {reviews.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActive(idx)}
                  aria-label={`Show review ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === active
                      ? "w-5 bg-gold"
                      : "w-1.5 bg-cream/40 hover:bg-cream/75"
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={next}
              aria-label="Next review"
              className="flex h-7 w-7 items-center justify-center rounded-full text-cream/85 transition-colors hover:bg-cream/15 hover:text-cream"
            >
              ›
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
