"use client";

import { useEffect, useMemo, useState } from "react";
import { stripEmojis } from "@/lib/description";

type ReviewEntry = {
  id: string;
  name: string;
  rating: number;
  text: string;
  city?: string;
  isUserAdded?: boolean;
  source?: "shopify" | "local" | "sample";
};

const SAMPLE_REVIEWS: ReviewEntry[] = [
  {
    id: "sample-1",
    name: "Ananya Sharma",
    city: "Jaipur",
    rating: 5,
    source: "sample",
    text: "I ordered this for my morning sadhana and the energy feels genuinely calming. The packaging was neat, the piece matched the photos closely, and having clear ritual guidance inside made it very easy to begin.",
  },
  {
    id: "sample-2",
    name: "Rohan Verma",
    city: "Pune",
    rating: 5,
    source: "sample",
    text: "What stood out most was the finish and authenticity details. Everything arrived safely wrapped with care instructions, and it has become a simple, grounding part of my daily routine.",
  },
  {
    id: "sample-3",
    name: "Meera Nair",
    city: "Kochi",
    rating: 5,
    source: "sample",
    text: "Ordered as a gift for my parents' pooja room and they truly loved it. Delivery was smooth and the quality feels thoughtful and honest for the price. Would definitely order again from Devama The Divine.",
  },
  {
    id: "sample-4",
    name: "Siddharth Kulkarni",
    city: "Bengaluru",
    rating: 4,
    source: "sample",
    text: "Clean presentation, genuine feel, and clear product information before buying. It looks even better in person and fits naturally into my meditation corner.",
  },
];

function storageKey(handle: string) {
  return `devama-reviews-${handle}`;
}

export default function ProductReviews({
  productHandle,
  productTitle,
}: {
  productHandle: string;
  productTitle: string;
}) {
  const [remoteReviews, setRemoteReviews] = useState<ReviewEntry[]>([]);
  const [userReviews, setUserReviews] = useState<ReviewEntry[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey(productHandle));
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setUserReviews(parsed);
      }
    } catch {
      // ignore storage errors
    }

    let cancelled = false;
    fetch(`/api/reviews?handle=${encodeURIComponent(productHandle)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data && Array.isArray(data.reviews)) {
          setRemoteReviews(data.reviews);
        }
      })
      .catch(() => {
        // stay on local + sample reviews
      });

    return () => {
      cancelled = true;
    };
  }, [productHandle]);

  const allReviews = useMemo(() => {
    const merged = [...userReviews, ...remoteReviews];
    const seen = new Set<string>();
    const unique: ReviewEntry[] = [];
    for (const r of merged) {
      if (!seen.has(r.id)) {
        seen.add(r.id);
        unique.push(r);
      }
    }
    return unique.length > 0 ? [...unique, ...SAMPLE_REVIEWS] : SAMPLE_REVIEWS;
  }, [userReviews, remoteReviews]);

  const current = allReviews[activeIndex % allReviews.length] ?? SAMPLE_REVIEWS[0];
  const cleanTitle = stripEmojis(productTitle);

  const goPrev = () =>
    setActiveIndex((i) => (i - 1 + allReviews.length) % allReviews.length);
  const goNext = () =>
    setActiveIndex((i) => (i + 1) % allReviews.length);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedText = text.trim();
    if (!trimmedName || trimmedText.length < 10) {
      setError("Please add your name and a short review (at least 10 characters).");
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

      const saved: ReviewEntry = data.review ?? {
        id: `local-${Date.now()}`,
        name: trimmedName,
        city: city.trim() || undefined,
        rating,
        text: trimmedText,
        isUserAdded: true,
        source: "local",
      };

      if (data.mode === "shopify") {
        setRemoteReviews((prev) => [saved, ...prev]);
        setSubmittedMsg("Thank you — your review is saved.");
      } else {
        const next = [saved, ...userReviews];
        setUserReviews(next);
        try {
          window.localStorage.setItem(storageKey(productHandle), JSON.stringify(next));
        } catch {
          // ignore storage errors
        }
        setSubmittedMsg("Thank you — your review has been added.");
      }

      setActiveIndex(0);
      setName("");
      setCity("");
      setRating(5);
      setText("");
      setShowForm(false);
      setTimeout(() => setSubmittedMsg(null), 3500);
    } catch {
      setError("Network error — please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="reviews"
      className="relative overflow-hidden rounded-3xl bg-sand px-5 py-12 sm:px-10 sm:py-16"
    >
      {/* Subtle decorative warm glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gold/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-maroon/10 blur-3xl"
      />

      <div className="relative mx-auto max-w-2xl">
        {/* Stacked offset backing card for scalloped / postage-note look */}
        <div className="relative">
          <div
            aria-hidden="true"
            className="absolute inset-0 translate-x-2 -translate-y-2 rotate-1 rounded-2xl bg-maroon/90 sm:translate-x-3 sm:-translate-y-3"
          />

          {/* Main Cream Review Note Card */}
          <article className="relative -rotate-1 rounded-2xl border-2 border-dashed border-maroon/25 bg-cream-card px-6 py-8 shadow-[0_18px_40px_-20px_rgba(22,18,16,0.28)] transition-transform duration-300 hover:rotate-0 sm:px-12 sm:py-10">
            {/* Top label + subtle count */}
            <div className="flex items-center justify-between gap-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/80">
                Customer Review
              </p>
              <span className="rounded-full bg-gold/20 px-2.5 py-0.5 text-[10px] font-semibold text-maroon">
                {current.source === "shopify"
                  ? "Verified review"
                  : current.isUserAdded
                  ? "Just added"
                  : "Sample review"}
              </span>
            </div>

            {/* Dashed divider */}
            <div className="my-4 border-t-2 border-dashed border-ink/25" />

            {/* Mixed italic + roman serif headline */}
            <h2 className="font-serif text-3xl leading-[1.08] tracking-tight text-ink sm:text-[42px]">
              <em className="italic font-medium">Honest</em> Review
              <br />
              from <em className="italic font-medium">Customer</em>
            </h2>

            {/* Review body */}
            <p className="mt-5 text-sm leading-[1.7] text-ink/85 sm:text-[15px]">
              {current.text}
            </p>

            {/* Bottom dashed divider */}
            <div className="my-6 border-t-2 border-dashed border-ink/25" />

            {/* Author + 5-star row */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-serif text-xl font-semibold text-ink sm:text-2xl">
                  {current.name}
                </p>
                <p className="text-[11px] text-clay">
                  {current.city ? `${current.city} · ` : ""}
                  {cleanTitle}
                </p>
              </div>

              <div
                aria-label={`${current.rating} out of 5 stars`}
                className="flex items-center gap-1 text-xl leading-none sm:text-2xl"
              >
                {[1, 2, 3, 4, 5].map((star) => (
                  <span
                    key={star}
                    className={
                      star <= current.rating ? "text-gold" : "text-line"
                    }
                  >
                    ★
                  </span>
                ))}
              </div>
            </div>
          </article>
        </div>

        {/* Footer handle + carousel controls + Add Review button */}
        <div className="mt-8 flex flex-col items-center gap-5">
          <div className="flex w-full flex-wrap items-center justify-between gap-4">
            <span className="text-xs font-medium tracking-wide text-ink/70">
              @devamathedivine
            </span>

            {/* Pagination controls */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous review"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-ink/20 bg-cream-card text-sm text-ink transition-colors hover:border-maroon hover:bg-maroon hover:text-cream"
              >
                ←
              </button>
              <div className="flex items-center gap-1.5 px-1">
                {allReviews.map((r, idx) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`View review ${idx + 1}`}
                    className={`h-2 rounded-full transition-all ${
                      idx === activeIndex % allReviews.length
                        ? "w-5 bg-maroon"
                        : "w-2 bg-clay/35 hover:bg-clay/60"
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next review"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-ink/20 bg-cream-card text-sm text-ink transition-colors hover:border-maroon hover:bg-maroon hover:text-cream"
              >
                →
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowForm((v) => !v)}
              className="rounded-full bg-coal px-5 py-2 text-xs font-semibold text-cream transition-colors hover:bg-maroon"
            >
              {showForm ? "Close form" : "Add a review"}
            </button>
          </div>

          {submittedMsg && (
            <p className="text-xs font-medium text-maroon">
              {submittedMsg}
            </p>
          )}

          {/* Inline Add Review Form */}
          {showForm && (
            <form
              onSubmit={handleSubmit}
              className="w-full rounded-2xl border border-line bg-cream-card p-5 shadow-xs sm:p-6"
            >
              <h3 className="font-serif text-xl font-semibold text-ink">
                Share your experience
              </h3>
              <p className="mt-1 text-xs text-clay">
                Writing about {cleanTitle}
              </p>

              {/* Star rating picker */}
              <div className="mt-4 flex items-center gap-1.5">
                <span className="mr-2 text-xs font-medium text-clay">
                  Rating
                </span>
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
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="Your name *"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-ink outline-none placeholder:text-clay/60 focus:border-gold-deep"
                />
                <input
                  type="text"
                  placeholder="City (optional)"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-ink outline-none placeholder:text-clay/60 focus:border-gold-deep"
                />
              </div>

              <textarea
                rows={4}
                placeholder="Share what you liked about this piece *"
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="mt-3 w-full resize-none rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-ink outline-none placeholder:text-clay/60 focus:border-gold-deep"
              />

              {error && (
                <p className="mt-2 text-xs font-medium text-terracotta">
                  {error}
                </p>
              )}

              <div className="mt-4 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-full border border-line px-4 py-2 text-xs font-medium text-clay hover:text-ink"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-full bg-maroon px-5 py-2 text-xs font-semibold text-cream transition-colors hover:bg-maroon-deep disabled:opacity-60"
                >
                  {submitting ? "Posting…" : "Post review"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
