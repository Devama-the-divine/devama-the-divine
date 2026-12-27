"use client";

import { useState } from "react";
import type { Review } from "@/lib/types";

const BACKDROPS = [
  "bg-gradient-to-br from-[#c85a17] via-[#9e3510] to-[#4a1808]",
  "bg-gradient-to-br from-[#1f1c19] via-[#0e0c0a] to-[#2c2520]",
  "bg-gradient-to-br from-[#5a1e19] via-[#3d120f] to-[#1c0907]",
  "bg-gradient-to-br from-[#c8a26a] via-[#9a7542] to-[#563d1e]",
  "bg-gradient-to-br from-[#8b7355] via-[#655039] to-[#2d2319]",
];

export default function Testimonials({ reviews }: { reviews: Review[] }) {
  // Ensure we always have 5 cards in the fanned stack for balanced symmetry
  const base = reviews.length >= 5
    ? reviews.slice(0, 5)
    : [
        ...reviews,
        ...reviews,
        ...reviews,
      ].slice(0, 5);

  const [active, setActive] = useState(2);

  if (base.length === 0) return null;

  return (
    <section className="w-full overflow-hidden bg-sand pt-16 pb-10 text-ink sm:pt-24 sm:pb-14">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
        {/* Fanned 5-card depth showcase */}
        <div className="relative mx-auto flex h-[310px] items-center justify-center sm:h-[360px]">
          {base.map((review, idx) => {
            // Circular signed distance from active (-2..+2)
            let offset = idx - active;
            if (offset > 2) offset -= base.length;
            if (offset < -2) offset += base.length;

            const abs = Math.abs(offset);
            const scale = offset === 0 ? 1 : abs === 1 ? 0.88 : 0.76;
            const translateX = offset * 175;
            const zIndex = 30 - abs * 10;
            const opacity = offset === 0 ? 1 : abs === 1 ? 0.92 : 0.78;
            const backdrop = BACKDROPS[idx % BACKDROPS.length];

            return (
              <button
                key={`${review.title}-${idx}`}
                type="button"
                onClick={() => setActive(idx)}
                aria-label={`Read review: ${review.title}`}
                style={{
                  transform: `translateX(${translateX}px) scale(${scale})`,
                  zIndex,
                  opacity,
                }}
                className={`absolute flex h-[280px] w-[260px] flex-col justify-center rounded-xl p-4 text-left shadow-[0_24px_50px_-20px_rgba(22,18,16,0.5)] transition-all duration-500 ease-out sm:h-[320px] sm:w-[300px] ${backdrop}`}
              >
                <div className="flex flex-col rounded-lg bg-cream-card p-5 text-ink shadow-md">
                  <p className="text-[10px] font-medium text-clay">
                    Devama The Divine
                  </p>
                  <blockquote className="mt-3 line-clamp-4 font-sans text-sm font-medium leading-snug text-ink sm:text-[15px]">
                    “{review.quote}”
                  </blockquote>
                  <div className="mt-5 flex items-center gap-2">
                    <span
                      aria-label="5 out of 5 stars"
                      className="text-[11px] tracking-[0.1em] text-ink"
                    >
                      ★★★★★
                    </span>
                    <span className="truncate text-[10px] font-medium text-clay">
                      {review.title}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Subtle dots for mobile navigation */}
        <div className="mt-6 flex items-center justify-center gap-2">
          {base.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setActive(idx)}
              aria-label={`Show review ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all ${
                idx === active ? "w-6 bg-maroon" : "w-1.5 bg-ink/25 hover:bg-ink/50"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
