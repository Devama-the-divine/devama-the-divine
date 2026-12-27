"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { inr } from "@/lib/format";

function badgeMeta(category: string): {
  bg: string;
  text: string;
  glyph: string;
  label: string;
} {
  const c = category.toUpperCase();
  if (c.startsWith("RUDRAKSHA")) {
    return { bg: "bg-maroon", text: "text-cream", glyph: "ॐ", label: "Rudraksha" };
  }
  if (c.startsWith("KARUNGALI")) {
    return { bg: "bg-coal", text: "text-gold", glyph: "✦", label: "Karungali" };
  }
  if (c.startsWith("BRACELETS")) {
    return { bg: "bg-white", text: "text-ink", glyph: "◎", label: "Bracelets" };
  }
  return { bg: "bg-gold-deep", text: "text-maroon-dark", glyph: "◈", label: "Devama" };
}

function shortTitle(title: string): string {
  return title.split("–")[0].split("-")[0].trim();
}

export default function TopTen({ products }: { products: Product[] }) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const items = products.slice(0, 10);

  const scroll = (dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const step = Math.max(300, Math.round(el.clientWidth * 0.75));
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  if (items.length === 0) return null;

  return (
    <section className="w-full bg-sand/75 text-ink border-b border-line">
      {/* ── Top hairline bar: Title + flush square arrows ── */}
      <div className="flex h-12 items-center justify-between border-b border-line pl-5 sm:h-14 sm:pl-8">
        <h2 className="text-xs font-medium tracking-tight text-ink sm:text-[13px]">
          Top {items.length}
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

      {/* ── Horizontal numbered showcase row ── */}
      <div
        ref={scrollerRef}
        className="flex overflow-x-auto no-scrollbar snap-x snap-mandatory border-b border-line"
      >
        {items.map((product, idx) => {
          const rank = idx + 1;
          const meta = badgeMeta(product.category);
          return (
            <Link
              key={product.id}
              href={`/products/${product.handle}`}
              className="group relative flex w-[78vw] shrink-0 snap-start flex-col justify-between overflow-hidden border-r border-line p-5 transition-colors hover:bg-cream-card/70 sm:w-[45vw] sm:p-6 lg:w-[25%]"
            >
              {/* Giant oversized italic rank number behind product */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-2 top-0 select-none font-sans text-[170px] font-bold italic leading-[0.85] tracking-[-0.06em] text-white/85 sm:text-[195px] lg:text-[210px]"
              >
                {rank}
              </span>

              {/* Optional badge */}
              <div className="relative z-10 min-h-[26px]">
                {product.badge && (
                  <span className="inline-flex items-center rounded-full bg-coal/75 px-3 py-1 text-[10px] font-semibold tracking-wide text-cream backdrop-blur-sm">
                    {product.badge}
                  </span>
                )}
              </div>

              {/* Centered product image overlapping the numeral */}
              <div className="relative z-10 mx-auto my-6 aspect-[4/3] w-full max-w-[260px] transition-transform duration-500 group-hover:scale-[1.06]">
                <Image
                  src={product.image}
                  alt={product.alt}
                  fill
                  sizes="(max-width: 640px) 78vw, (max-width: 1024px) 45vw, 25vw"
                  className="object-contain drop-shadow-[0_18px_28px_rgba(42,28,21,0.22)]"
                />
              </div>

              {/* Bottom square badge + title/by/price */}
              <div className="relative z-10 flex items-center gap-3 pt-2">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line/70 text-base font-semibold shadow-xs ${meta.bg} ${meta.text}`}
                >
                  {meta.glyph}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-semibold text-ink">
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
