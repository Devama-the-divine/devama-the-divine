"use client";

import React, { useEffect, useState } from "react";
import type { Review } from "@/lib/types";

interface DisplayReview {
  id: string;
  name: string;
  rating: number;
  review: string;
}

// Each letter is its own SVG, and its text lives inside it, so the two never drift apart
function Letter({
  place,
  width = 300,
  d,
  children,
}: {
  place: string;
  width?: number;
  d?: string;
  children?: React.ReactNode;
}) {
  return (
    <svg
      className={`rv-letter rv-${place}`}
      viewBox={`0 0 ${width} 400`}
      aria-hidden="true"
    >
      {d && <path d={d} className="rv-stroke" />}
      {children}
    </svg>
  );
}

// textLength keeps the word inside the stroke even if the web font fails to load
function OnStroke({
  x,
  y,
  angle,
  length,
  size = 44,
  children,
}: {
  x: number;
  y: number;
  angle: number;
  length: number;
  size?: number;
  children: React.ReactNode;
}) {
  return (
    <text
      transform={`translate(${x} ${y}) rotate(${angle})`}
      y={size * 0.35}
      fontSize={size}
      textLength={length}
      lengthAdjust="spacingAndGlyphs"
      textAnchor="middle"
      className="rv-on"
    >
      {children}
    </text>
  );
}

// Quote marks as shapes: flip = true draws the opening pair
function Quote({ x, y, flip }: { x: number; y: number; flip?: boolean }) {
  return (
    <g
      className="rv-quote"
      transform={`translate(${x} ${y}) rotate(${flip ? 180 : 0}) translate(-25 -18)`}
    >
      {[0, 28].map((dx) => (
        <path
          key={dx}
          transform={`translate(${dx} 0)`}
          d="M10 0a11 11 0 0 1 11 11c0 12-7 21-18 25l-3-5c7-3 10-7 11-11A11 11 0 0 1 10 0z"
        />
      ))}
    </g>
  );
}

// Small fillers for the gaps: [shape, top %, left %, size px, rotation]
const DECOR: [string, number, number, number, number][] = [
  ["★", 7, 27, 64, -15],
  ["●", 22, 32, 22, 0],
  ["★", 16, 69, 40, 20],
  ["●", 5, 66, 30, 0],
  ["★", 80, 29, 46, 12],
  ["●", 92, 36, 20, 0],
  ["★", 84, 67, 68, -18],
  ["●", 75, 71, 26, 0],
];

const E_SHAPE =
  "M55 205H250C250 115 205 70 150 70C90 70 55 130 55 205C55 285 100 335 165 335C200 335 232 322 255 300";

function Card({ name, rating = 5, review }: DisplayReview) {
  const stars = Math.max(0, Math.min(5, Math.round(rating)));
  const initial = (name || "D").trim().charAt(0).toUpperCase();

  return (
    <li className="rv-card">
      <div className="rv-person">
        <div className="rv-avatar" aria-hidden="true">
          {initial}
        </div>
        <div>
          <div className="rv-name">{name}</div>
          <div
            className="rv-stars"
            role="img"
            aria-label={`${stars} out of 5 stars`}
          >
            {"★".repeat(stars)}
            <span className="rv-empty">{"★".repeat(5 - stars)}</span>
          </div>
        </div>
      </div>
      <blockquote className="rv-text">{review}</blockquote>
    </li>
  );
}

// SSR-safe: 3 cards on desktop, 2 on tablet, 1 on phone
function usePerView() {
  const [per, setPer] = useState(3);
  useEffect(() => {
    const get = () =>
      window.innerWidth < 700 ? 1 : window.innerWidth < 1000 ? 2 : 3;
    const onResize = () => setPer(get());
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return per;
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
}

function Carousel({
  reviews,
  interval,
}: {
  reviews: DisplayReview[];
  interval: number;
}) {
  const per = usePerView();
  const reducedMotion = useReducedMotion();
  const [start, setStart] = useState(0);
  const [hover, setHover] = useState(false);

  const n = reviews.length;
  const canSlide = n > per;
  const first = canSlide ? start % n : 0;
  const visible = Array.from(
    { length: Math.min(per, n) },
    (_, i) => reviews[(first + i) % n]
  );

  useEffect(() => {
    if (!canSlide || reducedMotion || hover) return;
    const id = setTimeout(() => setStart((s) => (s + 1) % n), interval);
    return () => clearTimeout(id);
  }, [start, canSlide, reducedMotion, hover, interval, n]);

  return (
    <div
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocusCapture={() => setHover(true)}
      onBlurCapture={() => setHover(false)}
    >
      <ul key={first} className="rv-grid">
        {visible.map((r) => (
          <Card key={r.id} {...r} />
        ))}
      </ul>
    </div>
  );
}

export default function Testimonials({
  reviews,
  brand = "devama",
  title = "What our devotees say",
  accent = "#b4552d",
  cream = "#f8f6f1",
  interval = 4000,
}: {
  reviews: Review[];
  brand?: string;
  title?: string;
  accent?: string;
  cream?: string;
  interval?: number;
}) {
  if (!reviews.length) return null;

  const mapped: DisplayReview[] = reviews.map((r, i) => ({
    id: `${r.title}-${i}`,
    name: r.title,
    rating: 5,
    review: r.quote,
  }));

  return (
    <section
      className="rv"
      style={
        { "--accent": accent, "--cream": cream } as React.CSSProperties
      }
    >
      <style>{css}</style>

      <Letter place="r" d="M90 400V60M90 190C105 95 180 55 275 85">
        <Quote x={90} y={245} flip />
      </Letter>

      <Letter place="e1" d={E_SHAPE} />

      <Letter place="v" d="M60 30L150 340L240 30">
        <OnStroke x={102} y={176} angle={73.8} length={230} size={48}>
          #review
        </OnStroke>
      </Letter>

      <Letter place="i" d="M150 400V130">
        <circle cx="150" cy="55" r="52" className="rv-dot" />
        <OnStroke x={150} y={300} angle={-90} length={185} size={36}>
          #testimonial
        </OnStroke>
      </Letter>

      <Letter place="e2" d={E_SHAPE} />

      <Letter place="w" width={380} d="M40 40L110 350L190 100L270 350L340 40">
        <Quote x={79} y={218} />
        <OnStroke x={289} y={265} angle={-77} length={160} size={34}>
          #{brand.toLowerCase().replace(/\s+/g, "")}
        </OnStroke>
      </Letter>

      {DECOR.map(([shape, top, left, size, rot], i) => (
        <span
          key={i}
          className="rv-decor"
          aria-hidden="true"
          style={{
            top: `${top}%`,
            left: `${left}%`,
            fontSize: size,
            transform: `rotate(${rot}deg)`,
          }}
        >
          {shape}
        </span>
      ))}

      <div className="rv-content">
        <h2 className="rv-title">{title}</h2>
        <Carousel reviews={mapped} interval={interval} />
      </div>
    </section>
  );
}

const css = `
.rv {
  position: relative;
  display: grid;
  place-items: center;
  box-sizing: border-box;
  width: 100%;
  min-height: 100vh;
  --lw: min(25vw, 34vh);
  padding: 48px;
  overflow: hidden;
  background: var(--accent);
  font-family: var(--font-poppins), sans-serif;
}
.rv-letter { position: absolute; width: var(--lw); height: auto; overflow: visible; }
.rv-r  { top: 1%; left: 3%; transform: rotate(-14deg); }
.rv-e1 { top: 0; left: calc(50% - var(--lw) / 2); transform: rotate(12deg); }
.rv-v  { top: 2%; right: 4%; transform: rotate(-12deg); }
.rv-i  { bottom: 0; left: 4%; transform: rotate(10deg); }
.rv-e2 { bottom: -2%; left: calc(50% - var(--lw) / 2); transform: rotate(-24deg); }
.rv-w  { bottom: 1%; right: 3%; width: calc(var(--lw) * 1.27); transform: rotate(9deg); }
/* paper grain over the terracotta */
.rv::before {
  content: "";
  position: absolute;
  inset: 0;
  opacity: 0.18;
  mix-blend-mode: multiply;
  pointer-events: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
}
.rv-decor { position: absolute; line-height: 1; color: var(--cream); }
.rv-stroke { fill: none; stroke: var(--cream); stroke-width: 96; stroke-linejoin: miter; }
.rv-e1 .rv-stroke, .rv-e2 .rv-stroke { stroke-width: 82; }
.rv-w .rv-stroke { stroke-width: 80; }
.rv-dot { fill: var(--cream); }
.rv-on { fill: var(--accent); font-family: var(--font-poppins), sans-serif; font-weight: 600; }
.rv-quote { fill: var(--accent); }

.rv-content { position: relative; width: 100%; max-width: 1080px; text-align: center; }
.rv-title {
  display: inline-block;
  margin: 0 0 40px;
  padding: 10px 32px;
  background: var(--accent);
  border: 4px solid var(--cream);
  border-radius: 999px;
  color: var(--cream);
  font: 700 32px var(--font-poppins), sans-serif;
}
.rv-grid {
  display: flex;
  flex-wrap: nowrap;
  animation: rv-in 0.5s ease both;
  justify-content: center;
  gap: 28px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.rv-card {
  box-sizing: border-box;
  flex: 1 1 0;
  max-width: 380px;
  padding: 32px 28px;
  border-radius: 32px;
  background: var(--cream);
  box-shadow: 14px 22px 40px rgba(0, 0, 0, 0.3);
  color: #1f1814;
  text-align: left;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.rv-card:hover { transform: translateY(-8px); box-shadow: 18px 30px 48px rgba(0, 0, 0, 0.35); }
@keyframes rv-in { from { opacity: 0; transform: translateX(60px); } }
.rv-person { display: flex; align-items: center; gap: 14px; }
.rv-avatar {
  flex: none;
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: #5a1e19;
  color: #fff;
  font-size: 24px;
  font-weight: 700;
}
.rv-name { font-size: 18px; font-weight: 700; }
.rv-stars { color: #d99d3e; font-size: 18px; letter-spacing: 2px; }
.rv-empty { color: #d6d0c4; }
.rv-text { margin: 18px 0 0; font-size: 15px; line-height: 1.6; color: #362217; }

/* short laptop screens: tighter cards so the hashtags stay visible */
@media (min-width: 1000px) and (max-height: 750px) {
  .rv-title { margin-bottom: 20px; font-size: 26px; }
  .rv-card { padding: 18px 22px; }
  .rv-text { margin-top: 10px; font-size: 14px; line-height: 1.45; }
}
@media (prefers-reduced-motion: reduce) {
  .rv-grid { animation: none; }
  .rv-card, .rv-card:hover { transition: none; transform: none; }
}
@media (max-width: 700px) {
  .rv-decor { display: none; }
  .rv { --lw: 30vw; padding: calc(var(--lw) * 1.45) 20px; }
  .rv-title { font-size: 22px; }
}
`;
