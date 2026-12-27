"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type WallReview = {
  id: string;
  name: string;
  city?: string;
  rating: number;
  text: string;
  productHandle?: string;
  source?: "mongodb" | "local" | "sample";
};

const SAMPLE_WALL: WallReview[] = [
  {
    id: "w-1",
    name: "Ananya Sharma",
    city: "Jaipur",
    rating: 5,
    text: "The Rudraksha bead arrived neatly packed with clear care guidance. It feels genuinely grounding during my morning meditation.",
    source: "sample",
  },
  {
    id: "w-2",
    name: "Mohammad A",
    city: "Mumbai",
    rating: 5,
    text: "Every detail — from sourcing notes to bead size and ritual setup — was clearly explained before I ordered. Zero guesswork.",
    source: "sample",
  },
  {
    id: "w-3",
    name: "Jake R",
    city: "Bengaluru",
    rating: 5,
    text: "My Karungali mala feels solid, authentic, and thoughtfully finished. It has become a quiet, everyday companion.",
    source: "sample",
  },
  {
    id: "w-4",
    name: "Tara B",
    city: "Delhi",
    rating: 5,
    text: "Ordered the Vashikaran Raksha Potli for our home altar. Everything inside was well curated and packed with real care.",
    source: "sample",
  },
  {
    id: "w-5",
    name: "Rohan Verma",
    city: "Pune",
    rating: 5,
    text: "Smooth delivery, honest pricing, and responsive support when I asked about wearing guidelines. Easily my favorite spiritual store.",
    source: "sample",
  },
  {
    id: "w-6",
    name: "Meera Nair",
    city: "Kochi",
    rating: 5,
    text: "Gifted a bracelet and potli kit to my parents. The packaging looked refined and they loved how clear the instructions were.",
    source: "sample",
  },
];

const STORAGE_KEY = "devama-all-reviews";

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return name.trim().slice(0, 2).toUpperCase() || "D";
}

function ReviewCard({ review }: { review: WallReview }) {
  return (
    <article className="rounded-2xl border border-line/70 bg-white p-6 shadow-[0_8px_28px_-16px_rgba(22,18,16,0.14)] transition-transform duration-200 hover:-translate-y-0.5">
      <div className="flex items-center justify-between gap-2">
        <div
          aria-label={`${review.rating} out of 5 stars`}
          className="flex items-center gap-0.5 text-sm leading-none tracking-wide"
        >
          {[1, 2, 3, 4, 5].map((star) => (
            <span
              key={star}
              className={star <= review.rating ? "text-ink" : "text-line"}
            >
              ★
            </span>
          ))}
        </div>
        {review.source === "mongodb" && (
          <span className="rounded-full bg-gold/20 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-maroon">
            Verified
          </span>
        )}
      </div>

      <p className="mt-4 text-sm leading-relaxed text-ink/85">{review.text}</p>

      <div className="mt-5 flex items-center gap-3">
        <div
          aria-hidden="true"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sand text-xs font-semibold text-maroon"
        >
          {initials(review.name)}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-ink">
            {review.name}
          </p>
          {review.city && (
            <p className="truncate text-[11px] text-clay">{review.city}</p>
          )}
        </div>
      </div>
    </article>
  );
}

export default function ReviewsWall() {
  const [remoteReviews, setRemoteReviews] = useState<WallReview[]>([]);
  const [localReviews, setLocalReviews] = useState<WallReview[]>([]);

  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [productHandle, setProductHandle] = useState("general");
  const [rating, setRating] = useState(0);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);

  const formRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setLocalReviews(parsed);
      }
    } catch {
      // ignore storage errors
    }

    let cancelled = false;
    fetch("/api/reviews")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data && Array.isArray(data.reviews)) {
          setRemoteReviews(data.reviews);
        }
      })
      .catch(() => {
        // stay on local + sample
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const allReviews = useMemo(() => {
    const merged = [...localReviews, ...remoteReviews];
    const seen = new Set<string>();
    const unique: WallReview[] = [];
    for (const r of merged) {
      if (!seen.has(r.id)) {
        seen.add(r.id);
        unique.push(r);
      }
    }
    return [...unique, ...SAMPLE_WALL];
  }, [localReviews, remoteReviews]);

  // Split evenly into 3 staggered columns
  const cols: [WallReview[], WallReview[], WallReview[]] = [[], [], []];
  allReviews.forEach((r, i) => {
    cols[i % 3].push(r);
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating < 1) {
      setError("Please select a star rating.");
      return;
    }
    const trimmedName = name.trim();
    const trimmedText = text.trim();
    if (!trimmedName || trimmedText.length < 10) {
      setError("Please enter your name and a short review (at least 10 characters).");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productHandle,
          name: trimmedName,
          city: city.trim() || undefined,
          rating,
          text: trimmedText,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data?.error ?? "Could not save review.");
        setSubmitting(false);
        return;
      }

      const saved: WallReview = data.review ?? {
        id: `local-${Date.now()}`,
        productHandle,
        name: trimmedName,
        city: city.trim() || undefined,
        rating,
        text: trimmedText,
        source: "local",
      };

      if (data.mode === "mongodb") {
        setRemoteReviews((prev) => [saved, ...prev]);
        setSubmittedMsg("Thank you — your review is now live.");
      } else {
        const next = [saved, ...localReviews];
        setLocalReviews(next);
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        setSubmittedMsg("Thank you — your review has been added.");
      }

      setName("");
      setCity("");
      setRating(0);
      setText("");
      setTimeout(() => setSubmittedMsg(null), 4000);
    } catch {
      setError("Network error — please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {/* Centered Hero Header matching reference */}
      <header className="mx-auto max-w-2xl text-center">
        <h1 className="font-sans text-4xl font-bold leading-[1.06] tracking-[-0.03em] text-ink sm:text-5xl lg:text-[54px]">
          See why devotees trust
          <br />
          Devama The Divine
        </h1>

        {/* Trust Pill Badges */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-left shadow-2xs">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gold/25 text-xs text-maroon">
              ★
            </span>
            <span className="text-[11px] font-medium leading-tight text-ink">
              Rated 4.9 / 5
              <span className="block font-normal text-clay">
                Community Feedback
              </span>
            </span>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-left shadow-2xs">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-terracotta/15 text-xs font-bold text-terracotta">
              ✓
            </span>
            <span className="text-[11px] font-medium leading-tight text-ink">
              Lab-Certified
              <span className="block font-normal text-clay">
                Natural &amp; Energised
              </span>
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })
          }
          className="mt-6 rounded-full bg-coal px-6 py-2.5 text-xs font-semibold text-cream transition-colors hover:bg-maroon"
        >
          Write a review
        </button>
      </header>

      {/* 3-Column Staggered Testimonial Wall */}
      <div className="relative mt-14 lg:mt-20">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 lg:items-start">
          {/* Column 1 */}
          <div className="flex flex-col gap-5">
            {cols[0].map((r) => (
              <ReviewCard key={r.id} review={r} />
            ))}
          </div>

          {/* Column 2 — shifted slightly upward like the reference */}
          <div className="flex flex-col gap-5 lg:-mt-7">
            {cols[1].map((r) => (
              <ReviewCard key={r.id} review={r} />
            ))}
          </div>

          {/* Column 3 */}
          <div className="flex flex-col gap-5">
            {cols[2].map((r) => (
              <ReviewCard key={r.id} review={r} />
            ))}
          </div>
        </div>
      </div>

      {/* Add a Review Form */}
      <section
        ref={formRef}
        id="write-review"
        className="mx-auto mt-20 max-w-2xl rounded-3xl border border-line bg-white p-6 shadow-[0_12px_36px_-20px_rgba(22,18,16,0.18)] sm:p-10"
      >
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-deep">
          Share your story
        </p>
        <h2 className="mt-1.5 font-sans text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Add your review
        </h2>
        <p className="mt-1.5 text-sm text-clay">
          Tell others how your sacred piece fits into your daily practice.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {/* Star picker starting at 0 */}
          <div className="flex items-center gap-2">
            <span className="mr-1 text-xs font-medium text-clay">Rating *</span>
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                aria-label={`Rate ${star} stars`}
                className={`text-2xl leading-none transition-transform hover:scale-110 ${
                  star <= rating ? "text-gold" : "text-line"
                }`}
              >
                ★
              </button>
            ))}
            {rating > 0 && (
              <span className="ml-2 text-xs font-medium text-ink">
                {rating} / 5
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              type="text"
              placeholder="Your name *"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded-xl border border-line bg-cream-card/60 px-4 py-2.5 text-sm text-ink outline-none placeholder:text-clay/60 focus:border-gold-deep focus:bg-white"
            />
            <input
              type="text"
              placeholder="City (optional)"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="rounded-xl border border-line bg-cream-card/60 px-4 py-2.5 text-sm text-ink outline-none placeholder:text-clay/60 focus:border-gold-deep focus:bg-white"
            />
          </div>

          <div>
            <select
              value={productHandle}
              onChange={(e) => setProductHandle(e.target.value)}
              className="w-full rounded-xl border border-line bg-cream-card/60 px-4 py-2.5 text-sm text-ink outline-none focus:border-gold-deep focus:bg-white"
            >
              <option value="general">General Store Experience</option>
              <option value="rudraksha">Rudraksha Collection</option>
              <option value="karungali-ebony">Karungali Malas</option>
              <option value="energised-potali">Energised Potali</option>
              <option value="bracelets">Bracelets</option>
            </select>
          </div>

          <textarea
            rows={4}
            placeholder="Write your honest review *"
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full resize-none rounded-xl border border-line bg-cream-card/60 px-4 py-3 text-sm text-ink outline-none placeholder:text-clay/60 focus:border-gold-deep focus:bg-white"
          />

          {error && (
            <p className="text-xs font-medium text-terracotta">{error}</p>
          )}
          {submittedMsg && (
            <p className="text-xs font-medium text-maroon">{submittedMsg}</p>
          )}

          <div className="pt-1">
            <button
              type="submit"
              disabled={submitting}
              className="rounded-full bg-coal px-7 py-2.5 text-sm font-semibold text-cream transition-colors hover:bg-maroon disabled:opacity-60"
            >
              {submitting ? "Posting…" : "Post review"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
