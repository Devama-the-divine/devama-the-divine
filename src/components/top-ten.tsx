"use client";

import { useRef } from "react";
import Link from "next/link";
import type { Product } from "@/lib/types";
import ShowcaseCard from "./showcase-card";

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
    <section className="w-full bg-sand text-ink border-b border-line">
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
        className="flex gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory border-b border-line px-4 py-6 sm:px-6 lg:px-8"
      >
        {items.map((product, idx) => (
          <div
            key={product.id}
            className="w-[78vw] shrink-0 snap-start sm:w-[45vw] lg:w-[23.5%]"
          >
            <ShowcaseCard
              product={product}
              rank={idx + 1}
              badge={product.badge}
            />
          </div>
        ))}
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
