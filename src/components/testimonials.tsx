"use client";

import Image from "next/image";
import Link from "next/link";
import type { Review } from "@/lib/types";

const RUDRAKSHA_IMG =
  "https://devamathedivine.com/cdn/shop/files/3_1ca42fee-84ed-4fda-891d-9ff2d36fb6c2.png?v=1776102986&width=900";

const BUBBLE_POSITIONS = [
  "lg:left-[2%] lg:top-[8%] lg:w-[270px]",
  "lg:right-[2%] lg:top-[4%] lg:w-[275px]",
  "lg:left-[0%] lg:top-[44%] lg:w-[285px]",
  "lg:right-[0%] lg:top-[40%] lg:w-[270px]",
  "lg:left-[8%] lg:bottom-[6%] lg:w-[275px]",
  "lg:right-[7%] lg:bottom-[8%] lg:w-[265px]",
];

const AVATAR_BG = [
  "bg-maroon text-cream",
  "bg-coal text-gold",
  "bg-terracotta text-cream",
  "bg-gold-deep text-maroon-dark",
  "bg-espresso text-cream",
  "bg-maroon-deep text-gold",
];

function ReviewBubble({
  review,
  idx,
  className = "",
}: {
  review: Review;
  idx: number;
  className?: string;
}) {
  const initial = (review.title || "D").trim().charAt(0).toUpperCase();
  const avatarStyle = AVATAR_BG[idx % AVATAR_BG.length];

  return (
    <div
      className={`rounded-2xl border-2 border-gold/65 bg-cream-card px-4 py-3.5 text-left text-ink shadow-[0_20px_44px_-14px_rgba(22,18,16,0.5)] transition-transform duration-300 hover:-translate-y-1 hover:border-gold ${className}`}
    >
      <div className="flex items-start gap-3">
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold shadow-xs ${avatarStyle}`}
        >
          {initial}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="truncate text-[11px] font-semibold text-ink">
              {review.title}
            </span>
            <span
              aria-label="5 out of 5 stars"
              className="text-[11px] leading-none tracking-[0.08em] text-gold-deep"
            >
              ★★★★★
            </span>
          </div>
          <p className="mt-1 line-clamp-3 text-[12px] font-normal leading-snug text-ink/85">
            {review.quote}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function Testimonials({ reviews }: { reviews: Review[] }) {
  // Ensure we fill up to 5–6 balanced floating bubbles using real reviews
  const source =
    reviews.length >= 6
      ? reviews.slice(0, 6)
      : [...reviews, ...reviews, ...reviews].slice(0, Math.min(6, Math.max(reviews.length, 5)));

  if (source.length === 0) return null;

  return (
    <section className="relative w-full overflow-hidden bg-maroon py-16 text-cream sm:py-24">
      {/* Subtle warm radial gold spotlight behind the center Rudraksha */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_58%,rgba(217,157,62,0.28)_0%,rgba(90,30,25,0)_58%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-maroon-dark/40 via-transparent to-coal/55"
      />

      <div className="relative z-10 mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="text-center">
          <p className="eyebrow text-gold/90">Devama The Divine</p>
          <h2 className="mt-3 font-sans text-4xl font-semibold leading-[1.06] tracking-[-0.02em] text-cream sm:text-5xl lg:text-6xl">
            meet your sacred
            <span className="mt-1 block font-serif font-medium italic text-gold">
              daily companion
            </span>
          </h2>
        </div>

        {/* Desktop: Floating Review Bubbles orbiting the Center Rudraksha */}
        <div className="relative mx-auto mt-10 hidden min-h-[500px] max-w-[1140px] items-center justify-center lg:flex">
          {/* Glowing sacred ring behind Rudraksha */}
          <div
            aria-hidden="true"
            className="pointer-events-none h-[340px] w-[340px] rounded-full border border-gold/25 bg-gold/5 shadow-[0_0_90px_rgba(217,157,62,0.22)]"
          />

          {/* Center Rudraksha */}
          <Link
            href="/products/5-mukhi-rudraksha"
            aria-label="Explore 5 Mukhi Rudraksha"
            className="group absolute z-10 h-[310px] w-[310px] transition-transform duration-500 hover:scale-105"
          >
            <Image
              src={RUDRAKSHA_IMG}
              alt="Certified 5 Mukhi Rudraksha"
              fill
              sizes="310px"
              className="object-contain drop-shadow-[0_28px_46px_rgba(22,18,16,0.65)]"
            />
          </Link>

          {/* Orbiting review bubbles */}
          {source.map((review, idx) => (
            <ReviewBubble
              key={`desk-${review.title}-${idx}`}
              review={review}
              idx={idx}
              className={`absolute z-20 ${BUBBLE_POSITIONS[idx] ?? ""}`}
            />
          ))}
        </div>

        {/* Mobile / Tablet: Center Rudraksha + stacked review bubbles */}
        <div className="mt-8 lg:hidden">
          <Link
            href="/products/5-mukhi-rudraksha"
            aria-label="Explore 5 Mukhi Rudraksha"
            className="relative mx-auto block aspect-square w-52 sm:w-64"
          >
            <Image
              src={RUDRAKSHA_IMG}
              alt="Certified 5 Mukhi Rudraksha"
              fill
              sizes="(max-width: 640px) 208px, 256px"
              className="object-contain drop-shadow-[0_20px_34px_rgba(22,18,16,0.6)]"
            />
          </Link>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {source.slice(0, 4).map((review, idx) => (
              <ReviewBubble
                key={`mob-${review.title}-${idx}`}
                review={review}
                idx={idx}
              />
            ))}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="mt-10 flex justify-center">
          <Link
            href="/reviews"
            className="inline-flex h-11 items-center justify-center rounded-full border border-gold/40 bg-cream-card/10 px-7 text-xs font-semibold tracking-wide text-cream backdrop-blur-sm transition-all hover:bg-gold hover:text-maroon-dark"
          >
            Read all reviews
          </Link>
        </div>
      </div>
    </section>
  );
}
