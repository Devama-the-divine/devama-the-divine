"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { inr } from "@/lib/format";

const MARQUEE_ITEMS = [
  { label: "GOVT. CERTIFIED", style: "font-sans font-extrabold tracking-[0.14em]" },
  { label: "LAB TESTED", style: "font-sans font-black tracking-[-0.02em]" },
  { label: "HIMALAYAN ORIGIN", style: "font-serif italic font-semibold tracking-wide" },
  { label: "ENERGISED", style: "font-serif font-medium tracking-[0.22em]" },
  { label: "NATURAL EBONY", style: "font-sans font-bold tracking-[0.08em]" },
  { label: "INSURED DELIVERY", style: "font-sans font-extrabold tracking-[0.06em]" },
];

function badgeMeta(category: string): {
  bg: string;
  text: string;
  glyph: string;
} {
  const c = category.toUpperCase();
  if (c.startsWith("RUDRAKSHA")) {
    return { bg: "bg-terracotta", text: "text-cream", glyph: "ॐ" };
  }
  if (c.startsWith("KARUNGALI")) {
    return { bg: "bg-coal", text: "text-gold", glyph: "✦" };
  }
  if (c.startsWith("BRACELETS")) {
    return { bg: "bg-white", text: "text-ink", glyph: "◎" };
  }
  return { bg: "bg-gold-deep", text: "text-maroon-dark", glyph: "◈" };
}

function shortTitle(title: string): string {
  return title.split("–")[0].split("-")[0].trim();
}

export default function FeaturedReleases({ products }: { products: Product[] }) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  // Rotate so this row feels distinct from Top 10 while showing real pieces
  const items = products.length > 4 ? [...products.slice(4), ...products.slice(0, 4)] : products;

  const scroll = (dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const step = Math.max(300, Math.round(el.clientWidth * 0.75));
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  if (items.length === 0) return null;

  return (
    <section className="w-full bg-sand/75 text-ink border-b border-line">
      {/* ── "Featured in" dark rounded marquee strip ── */}
      <div className="px-4 pb-8 pt-4 sm:px-6 sm:pb-10 lg:px-8">
        <p className="mb-4 text-center text-xs font-medium tracking-tight text-ink/80">
          Verified &amp; Crafted With
        </p>

        <div className="relative overflow-hidden rounded-xl bg-coal py-6 text-cream shadow-[0_14px_34px_-16px_rgba(28,19,16,0.5)] sm:py-7">
          {/* Subtle edge fades */}
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-coal to-transparent sm:w-20" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-coal to-transparent sm:w-20" />

          <div className="animate-marquee items-center gap-12 sm:gap-16">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
              <span
                key={`${item.label}-${idx}`}
                className={`whitespace-nowrap text-xl text-cream sm:text-2xl ${item.style} ${
                  idx % 3 === 0 ? "rounded border border-cream/35 px-2.5 py-0.5 text-base sm:text-lg" : ""
                }`}
              >
                {item.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* ── Top hairline bar: Featured New Releases + flush arrows ── */}
      <div className="flex h-12 items-center justify-between border-y border-line pl-5 sm:h-14 sm:pl-8">
        <h2 className="text-xs font-medium tracking-tight text-ink sm:text-[13px]">
          Featured New Releases
        </h2>
        <div className="flex h-full items-stretch">
          <button
            type="button"
            onClick={() => scroll(-1)}
            aria-label="Scroll left"
            className="flex w-12 items-center justify-center border-l border-line text-ink/70 transition-colors hover:bg-cream hover:text-maroon sm:w-14"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.7}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path d="M15 6l-6 6 6 6" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => scroll(1)}
            aria-label="Scroll right"
            className="flex w-12 items-center justify-center border-l border-line text-ink transition-colors hover:bg-cream hover:text-maroon sm:w-14"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.7}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path d="M9 6l6 6-6 6" />
            </svg>
          </button>
        </div>
      </div>

      {/* ── Horizontal cards row with "New In" badges ── */}
      <div
        ref={scrollerRef}
        className="flex overflow-x-auto no-scrollbar snap-x snap-mandatory border-b border-line"
      >
        {items.map((product) => {
          const meta = badgeMeta(product.category);
          return (
            <Link
              key={`rel-${product.id}`}
              href={`/products/${product.handle}`}
              className="group relative flex w-[78vw] shrink-0 snap-start flex-col justify-between overflow-hidden border-r border-line p-5 transition-colors hover:bg-cream-card/70 sm:w-[45vw] sm:p-6 lg:w-[25%]"
            >
              {/* Top-left New In pill */}
              <div className="relative z-10">
                <span className="inline-flex items-center rounded-full bg-maroon px-3 py-1 text-[10px] font-semibold tracking-wide text-cream">
                  New In
                </span>
              </div>

              {/* Product image */}
              <div className="relative mx-auto my-8 aspect-[4/3] w-full max-w-[260px] transition-transform duration-500 group-hover:scale-[1.06]">
                <Image
                  src={product.image}
                  alt={product.alt}
                  fill
                  sizes="(max-width: 640px) 78vw, (max-width: 1024px) 45vw, 25vw"
                  className="object-contain drop-shadow-[0_18px_28px_rgba(42,28,21,0.2)]"
                />
              </div>

              {/* Bottom badge + meta */}
              <div className="relative z-10 flex items-center gap-3 pt-2">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line/70 text-base font-semibold shadow-xs ${meta.bg} ${meta.text}`}
                >
                  {meta.glyph}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-semibold uppercase tracking-tight text-ink">
                    {shortTitle(product.title)}
                  </p>
                  <p className="truncate text-[11px] text-clay">
                    By{" "}
                    <span className="underline underline-offset-2">
                      Devama
                    </span>
                  </p>
                  <p className="text-[11px] font-medium text-ink/80">
                    {inr(product.price)}
                  </p>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* ── Centered See All button ── */}
      <div className="flex flex-col items-center px-5 py-10 sm:py-12">
        <Link
          href="/collections/all"
          className="inline-flex h-11 w-full max-w-xl items-center justify-center rounded-lg border border-line bg-cream-card/90 text-xs font-semibold text-ink transition-all hover:border-maroon/40 hover:bg-white hover:text-maroon"
        >
          See All
        </Link>
      </div>
    </section>
  );
}
