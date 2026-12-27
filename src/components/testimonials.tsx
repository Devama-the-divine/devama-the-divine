"use client";

import React, { useEffect, useId, useState } from "react";
import type { Review } from "@/lib/types";

interface DisplayReview {
  name: string;
  rating: number;
  review: string;
}

const SLOTS = 6; // bubbles on screen: 3 on the left, 3 on the right

const DEFAULT_RUDRAKSHA_IMG =
  "https://devamathedivine.com/cdn/shop/files/3_1ca42fee-84ed-4fda-891d-9ff2d36fb6c2.png?v=1776102986&width=900";

// Pits spread over a sphere (golden-angle spiral), flatter and smaller near the edge
const PITS = Array.from({ length: 170 }, (_, i) => {
  const d = Math.sqrt((i + 0.5) / 170);
  const a = i * 2.39996;
  const squash = Math.sqrt(1 - d * d * 0.85);
  return {
    x: 200 + Math.cos(a) * d * 172,
    y: 200 + Math.sin(a) * d * 172,
    turn: (a * 180) / Math.PI,
    squash,
    bend: ((i * 37) % 15) - 7,
    spin: (i * 73) % 180,
  };
});

// Stand-in artwork with unique IDs per instance, shown if product photo fails
function DrawnBead() {
  const uid = useId().replace(/:/g, "");
  const baseId = `rd-base-${uid}`;
  const shadeId = `rd-shade-${uid}`;
  const roughId = `rd-rough-${uid}`;

  return (
    <svg
      className="rd-mala"
      viewBox="0 0 400 400"
      role="img"
      aria-label="Rudraksha bead"
    >
      <defs>
        <radialGradient id={baseId} cx="35%" cy="28%" r="75%">
          <stop offset="0" stopColor="#d5854d" />
          <stop offset="0.55" stopColor="#9a4a24" />
          <stop offset="1" stopColor="#3f1a0a" />
        </radialGradient>
        <radialGradient id={shadeId} cx="35%" cy="28%" r="78%">
          <stop offset="0.4" stopColor="#1c0903" stopOpacity="0" />
          <stop offset="1" stopColor="#1c0903" stopOpacity="0.7" />
        </radialGradient>
        <filter id={roughId} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.05"
            numOctaves="3"
            seed="4"
            result="n"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="n"
            scale="16"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
      <g filter={`url(#${roughId})`}>
        <circle cx="200" cy="200" r="182" fill={`url(#${baseId})`} />
        {PITS.map((p, i) => (
          <g
            key={i}
            transform={`translate(${p.x} ${p.y}) rotate(${p.turn}) scale(${p.squash} 1) rotate(${p.spin})`}
            fill="none"
            strokeLinecap="round"
          >
            <path
              d={`M-7 0Q0 ${p.bend} 7 0`}
              stroke="#e39a62"
              strokeOpacity="0.75"
              strokeWidth="15"
              transform="translate(2 2.5)"
            />
            <path
              d={`M-7 0Q0 ${p.bend} 7 0`}
              stroke="#3a1507"
              strokeWidth="10"
            />
          </g>
        ))}
        {/* mukhi lines */}
        <g fill="none" stroke="#240d04" strokeWidth="6" strokeLinecap="round">
          <path d="M128 100C95 160 105 275 165 372" />
          <path d="M128 100C200 140 232 255 225 380" />
          <path d="M128 100C220 70 325 125 372 230" />
          <path d="M128 100C100 135 60 155 24 165" />
        </g>
        <circle cx="128" cy="100" r="14" fill="#240d04" />
        <circle cx="200" cy="200" r="182" fill={`url(#${shadeId})`} />
      </g>
    </svg>
  );
}

function Product({ src }: { src?: string }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) return <DrawnBead />;
  return (
    <img
      className="rd-mala"
      src={src}
      alt="Certified 5 Mukhi Rudraksha bead"
      onError={() => setFailed(true)}
    />
  );
}

function Bubble({ name, rating = 5, review }: DisplayReview) {
  const stars = Math.max(0, Math.min(5, Math.round(rating)));
  const initial = (name || "D").trim().charAt(0).toUpperCase();

  return (
    <figure className="rd-bubble">
      <div className="rd-avatar" aria-hidden="true">
        {initial}
      </div>
      <div className="rd-body">
        <div
          className="rd-stars"
          role="img"
          aria-label={`${stars} out of 5 stars`}
        >
          {"★".repeat(stars)}
          <span className="rd-empty">{"★".repeat(5 - stars)}</span>
        </div>
        <blockquote>{review}</blockquote>
        <figcaption>{name}</figcaption>
      </div>
    </figure>
  );
}

export default function Testimonials({
  reviews,
  brand = "Devama The Divine",
  productImage = DEFAULT_RUDRAKSHA_IMG,
  interval = 3200,
}: {
  reviews: Review[];
  brand?: string;
  productImage?: string;
  interval?: number;
}) {
  const [step, setStep] = useState(0);
  const [hover, setHover] = useState(false);

  const items: DisplayReview[] = reviews.map((r) => ({
    name: r.title,
    rating: 5,
    review: r.quote,
  }));

  const n = items.length;

  useEffect(() => {
    if (n <= SLOTS || hover) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setTimeout(() => setStep((s) => s + 1), interval);
    return () => clearTimeout(id);
  }, [step, hover, n, interval]);

  if (n === 0) return null;

  // Fill all 6 slots cleanly even when fewer than 6 reviews exist
  const pool =
    n >= SLOTS ? items : [...items, ...items, ...items].slice(0, Math.max(n, SLOTS));
  const poolLen = pool.length;

  // Each step swaps just one bubble, in turn
  const column = (slots: number[]) => (
    <div
      className="rd-column"
      aria-live="off"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocusCapture={() => setHover(true)}
      onBlurCapture={() => setHover(false)}
    >
      {slots.map((slot) => {
        if (slot >= poolLen) return null;
        const index =
          (slot + SLOTS * Math.floor((step + SLOTS - 1 - slot) / SLOTS)) %
          poolLen;
        return <Bubble key={`${slot}-${index}`} {...pool[index]} />;
      })}
    </div>
  );

  return (
    <section className="rd">
      <style>{css}</style>
      <header className="rd-header">
        <div className="rd-brand">{brand}</div>
        <h2>
          Rudraksha
          <em>
            loved by <b>our devotees</b>
          </em>
        </h2>
      </header>
      <div className="rd-stage">
        {column([0, 2, 4])}
        <div className="rd-product">
          <Product src={productImage} />
        </div>
        {column([1, 3, 5])}
      </div>
    </section>
  );
}

const css = `
.rd {
  position: relative;
  z-index: 20;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  padding: 56px 48px;
  overflow: hidden;
  font-family: var(--font-poppins), sans-serif;
  color: #f8f6f1;
  background:
    radial-gradient(circle at 50% 54%, rgba(217, 157, 62, 0.24) 0%, rgba(90, 30, 25, 0) 48%),
    radial-gradient(ellipse 26% 18% at 15% 22%, rgba(217, 157, 62, 0.08), transparent 100%),
    radial-gradient(ellipse 28% 20% at 86% 78%, rgba(217, 157, 62, 0.08), transparent 100%),
    linear-gradient(180deg, #3a110d 0%, #5a1e19 52%, #161210 100%);
}
.rd-header {
  text-align: center;
  position: relative;
  z-index: 2;
}
.rd-brand {
  font: 600 12px var(--font-poppins), sans-serif;
  letter-spacing: 0.24em;
  text-transform: uppercase;
  color: #d99d3e;
}
.rd h2 {
  margin: 10px 0 0;
  font: 600 clamp(34px, 5.5vh, 58px)/1.12 var(--font-cormorant), serif;
  color: #f8f6f1;
}
.rd h2 em {
  display: block;
  font-weight: 400;
  font-size: 0.78em;
  color: #f2e8d5;
}
.rd-stage {
  flex: 1;
  display: grid;
  grid-template-columns: 1fr minmax(280px, 1.05fr) 1fr;
  align-items: center;
  gap: 28px;
  width: 100%;
  max-width: 1380px;
  margin: 24px auto 0;
  position: relative;
  z-index: 2;
}
.rd-column {
  display: flex;
  flex-direction: column;
  gap: 5vh;
}
.rd-column:first-child > :nth-child(2) {
  transform: translateX(30px);
}
.rd-column:last-child > :nth-child(2) {
  transform: translateX(-30px);
}
.rd-product {
  display: flex;
  justify-content: center;
  align-items: center;
}
.rd-mala {
  width: 100%;
  max-width: 440px;
  max-height: 60vh;
  object-fit: contain;
  filter: drop-shadow(0 28px 34px rgba(10, 6, 4, 0.55));
  transition: transform 0.5s ease;
}
.rd-mala:hover {
  transform: scale(1.04);
}
.rd-bubble {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  margin: 0;
  padding: 16px 20px;
  border: 1.5px solid rgba(217, 157, 62, 0.65);
  border-radius: 22px;
  background: #f8f6f1;
  box-shadow: 0 18px 36px -14px rgba(10, 6, 4, 0.5);
  color: #1f1814;
  animation: rd-in 0.55s ease both;
}
.rd-body {
  min-width: 0;
}
.rd-bubble blockquote {
  margin: 4px 0 6px;
  font-size: 13px;
  line-height: 1.45;
  color: #362217;
}
.rd-bubble figcaption {
  font-size: 11px;
  font-weight: 600;
  color: #6e6259;
}
.rd-avatar {
  flex: none;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: #5a1e19;
  color: #f8f6f1;
  font-weight: 700;
  font-size: 17px;
}
.rd-stars {
  color: #c48424;
  font-size: 13px;
  letter-spacing: 2px;
  line-height: 1;
}
.rd-empty {
  color: #d6d0c4;
}
@keyframes rd-in {
  from { opacity: 0; scale: 0.9; }
}
@media (prefers-reduced-motion: reduce) {
  .rd-bubble { animation: none; }
}
@media (max-width: 960px) {
  .rd { padding: 48px 20px; }
  .rd-stage { display: flex; flex-direction: column; gap: 20px; }
  .rd-product { order: -1; width: 100%; }
  .rd-mala { max-width: 280px; }
  .rd-column { width: 100%; max-width: 480px; gap: 14px; }
  .rd-column > * { transform: none !important; }
}
`;
