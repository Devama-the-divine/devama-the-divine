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
  source?: "mongodb" | "local" | "sample";
};

const SAMPLE_REVIEWS: ReviewEntry[] = [
  {
    id: "sample-1",
    name: "Ananya Sharma",
    city: "Jaipur",
    rating: 5,
    source: "sample",
    text: "Ordered this for my morning sadhana and the energy feels genuinely calming. Neat packaging and clear ritual guidance inside.",
  },
  {
    id: "sample-2",
    name: "Rohan Verma",
    city: "Pune",
    rating: 5,
    source: "sample",
    text: "The finish and authenticity details stood out most. Safely wrapped with care instructions — a grounding part of my daily routine.",
  },
  {
    id: "sample-3",
    name: "Meera Nair",
    city: "Kochi",
    rating: 5,
    source: "sample",
    text: "Gifted this for my parents' pooja room and they truly loved it. Smooth delivery and honest quality for the price.",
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
  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [rating, setRating] = useState(0);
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

  const cleanTitle = stripEmojis(productTitle);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedText = text.trim();
    if (rating < 1) {
      setError("Please select a star rating.");
      return;
    }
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

      if (data.mode === "mongodb") {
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

      setName("");
      setCity("");
      setRating(0);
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
    <section id="reviews" className="py-2">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-deep">
            Customer Reviews
          </p>
          <h2 className="mt-1 font-serif text-2xl font-semibold text-ink sm:text-3xl">
            <em className="italic font-medium">Honest</em> notes from customers
          </h2>
        </div>
        <span className="text-xs font-medium text-clay">@devamathedivine</span>
      </div>

      {/* Compact stamp cards lined up in a row, with Add Review card last */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {allReviews.map((review, idx) => (
          <div key={review.id} className="relative flex">
            {/* Subtle offset maroon stamp backing */}
            <div
              aria-hidden="true"
              className={`absolute inset-0 translate-x-1.5 -translate-y-1.5 rounded-xl bg-maroon/85 ${
                idx % 2 === 0 ? "rotate-1" : "-rotate-1"
              }`}
            />

            <article
              className={`relative flex w-full flex-col rounded-xl border border-dashed border-maroon/25 bg-cream-card p-5 shadow-[0_10px_24px_-16px_rgba(22,18,16,0.22)] transition-transform duration-200 hover:rotate-0 hover:-translate-y-0.5 ${
                idx % 2 === 0 ? "-rotate-[0.6deg]" : "rotate-[0.6deg]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[9px] font-semibold uppercase tracking-[0.18em] text-ink/70">
                  Review
                </span>
                <span className="rounded-full bg-gold/20 px-2 py-0.5 text-[9px] font-semibold text-maroon">
                  {review.source === "mongodb"
                    ? "Verified"
                    : review.isUserAdded
                    ? "New"
                    : "Sample"}
                </span>
              </div>

              <div className="my-2.5 border-t border-dashed border-ink/20" />

              <p className="font-serif text-lg leading-snug text-ink">
                <em className="italic font-medium">Honest</em> Review
              </p>

              <p className="mt-2.5 flex-1 text-xs leading-relaxed text-ink/80">
                {review.text}
              </p>

              <div className="my-3 border-t border-dashed border-ink/20" />

              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-serif text-sm font-semibold text-ink">
                    {review.name}
                  </p>
                  {review.city && (
                    <p className="truncate text-[10px] text-clay">
                      {review.city}
                    </p>
                  )}
                </div>

                <div
                  aria-label={`${review.rating} out of 5 stars`}
                  className="flex shrink-0 items-center gap-0.5 text-xs leading-none"
                >
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span
                      key={star}
                      className={star <= review.rating ? "text-gold" : "text-line"}
                    >
                      ★
                    </span>
                  ))}
                </div>
              </div>
            </article>
          </div>
        ))}

        {/* Final card in the row: Add Review stamp card */}
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="group relative flex min-h-[220px] flex-col items-center justify-center rounded-xl border-2 border-dashed border-maroon/35 bg-cream-card/70 p-6 text-center transition-all hover:-translate-y-0.5 hover:border-maroon hover:bg-cream-card"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-coal text-xl font-medium text-cream transition-colors group-hover:bg-maroon">
            {showForm ? "×" : "+"}
          </span>
          <p className="mt-3 font-serif text-xl font-semibold text-ink">
            {showForm ? "Close form" : "Add a review"}
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-clay">
            Share your experience with {cleanTitle}
          </p>
        </button>
      </div>

      {submittedMsg && (
        <p className="mt-4 text-xs font-medium text-maroon">{submittedMsg}</p>
      )}

      {/* Inline Add Review Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mt-6 max-w-xl rounded-2xl border border-dashed border-maroon/30 bg-cream-card p-5 shadow-xs sm:p-6"
        >
          <h3 className="font-serif text-xl font-semibold text-ink">
            Write your review
          </h3>
          <p className="mt-1 text-xs text-clay">
            Reviewing {cleanTitle}
          </p>

          <div className="mt-4 flex items-center gap-1.5">
            <span className="mr-2 text-xs font-medium text-clay">Rating</span>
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
              className="rounded-xl border border-line bg-white px-3.5 py-2 text-sm text-ink outline-none placeholder:text-clay/60 focus:border-gold-deep"
            />
            <input
              type="text"
              placeholder="City (optional)"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="rounded-xl border border-line bg-white px-3.5 py-2 text-sm text-ink outline-none placeholder:text-clay/60 focus:border-gold-deep"
            />
          </div>

          <textarea
            rows={3}
            placeholder="Share what you liked about this piece *"
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="mt-3 w-full resize-none rounded-xl border border-line bg-white px-3.5 py-2 text-sm text-ink outline-none placeholder:text-clay/60 focus:border-gold-deep"
          />

          {error && (
            <p className="mt-2 text-xs font-medium text-terracotta">{error}</p>
          )}

          <div className="mt-4 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-full border border-line px-4 py-1.5 text-xs font-medium text-clay hover:text-ink"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-full bg-maroon px-5 py-1.5 text-xs font-semibold text-cream transition-colors hover:bg-maroon-deep disabled:opacity-60"
            >
              {submitting ? "Posting…" : "Post review"}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
