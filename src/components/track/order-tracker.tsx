"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/auth-provider";
import type { ShopifyOrderSummary } from "@/lib/shopify-auth";
import { inr } from "@/lib/format";
import AuthModal from "@/components/auth-modal";

type StepState = "done" | "current" | "upcoming";

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getStageIndex(order: ShopifyOrderSummary): number {
  const f = (order.fulfillmentStatus || "").toUpperCase();
  const fin = (order.financialStatus || "").toUpperCase();

  if (f.includes("DELIVERED") || f === "FULFILLED") return 3;
  if (f.includes("SHIPPED") || f.includes("TRANSIT") || f.includes("PARTIAL")) {
    return 2;
  }
  if (f.includes("PROGRESS") || f.includes("PREPAR") || fin === "PAID") {
    return 1;
  }
  return 0;
}

function getStatusBadge(order: ShopifyOrderSummary): {
  label: string;
  classes: string;
} {
  const stage = getStageIndex(order);
  if (stage === 3) {
    return { label: "Delivered", classes: "bg-emerald-100 text-emerald-800" };
  }
  if (stage === 2) {
    return { label: "Shipped", classes: "bg-amber-100 text-amber-800" };
  }
  if (stage === 1) {
    return { label: "Processing", classes: "bg-gold/25 text-maroon-dark" };
  }
  return { label: "Order Placed", classes: "bg-sand text-ink" };
}

function stepState(idx: number, currentStage: number): StepState {
  if (idx < currentStage) return "done";
  if (idx === currentStage) return "current";
  return "upcoming";
}

function StepIcon({
  kind,
  className,
}: {
  kind: "received" | "processed" | "shipped" | "arrived";
  className?: string;
}) {
  if (kind === "received") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
        <path d="M5 3h14v18l-2.5-1.5L14 21l-2-1.5L10 21l-2.5-1.5L5 21V3z" />
        <path d="M9 10l2 2 4-4" />
      </svg>
    );
  }
  if (kind === "processed") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
        <path d="M21 8l-9-5-9 5v8l9 5 9-5V8z" />
        <path d="M3 8l9 5 9-5M12 13v8" />
      </svg>
    );
  }
  if (kind === "shipped") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
        <rect x="2" y="7" width="13" height="9" rx="1.5" />
        <path d="M15 10h4l3 3v3h-7v-6z" />
        <circle cx="6.5" cy="17.5" r="1.5" />
        <circle cx="18.5" cy="17.5" r="1.5" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M3 10.5L12 3l9 7.5" />
      <path d="M5 9.5V20h14V9.5" />
      <path d="M9.5 20v-6h5v6" />
    </svg>
  );
}

const TIMELINE_STEPS: {
  kind: "received" | "processed" | "shipped" | "arrived";
  top: string;
  label: string;
  short: string;
  desc: string;
}[] = [
  {
    kind: "received",
    top: "Order",
    label: "Received",
    short: "Ordered",
    desc: "We have received your order.",
  },
  {
    kind: "processed",
    top: "Order",
    label: "Processed",
    short: "Confirmed",
    desc: "Your sacred items are being prepared & packed.",
  },
  {
    kind: "shipped",
    top: "Package",
    label: "Shipped",
    short: "Shipped",
    desc: "Your package is on its way to you.",
  },
  {
    kind: "arrived",
    top: "Package",
    label: "Arrived",
    short: "Delivered",
    desc: "Package delivered to your address.",
  },
];

export default function OrderTracker() {
  const { ready, isLoggedIn, ssoEnabled, orders, user } = useAuth();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [authOpen, setAuthOpen] = useState(false);

  if (!ready) {
    return (
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[360px_1fr]">
        <div className="h-72 animate-pulse rounded-3xl bg-line/50" />
        <div className="h-96 animate-pulse rounded-3xl bg-line/50" />
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <div className="mt-8 mx-auto max-w-xl rounded-3xl border border-line bg-cream-card p-8 text-center shadow-[0_12px_36px_-20px_rgba(22,18,16,0.18)] sm:p-12">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sand text-maroon">
          <StepIcon kind="shipped" className="h-7 w-7" />
        </div>
        <h2 className="mt-5 font-sans text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Track all your orders in one place
        </h2>
        <p className="mt-2.5 text-sm leading-relaxed text-clay">
          No order ID needed. Sign in to view every Devama order with live
          delivery progress, status updates, and item summaries.
        </p>

        <div className="mt-7 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          {ssoEnabled ? (
            <a
              href="/api/auth/login"
              className="w-full rounded-full bg-coal px-7 py-3 text-sm font-semibold text-cream transition-colors hover:bg-maroon sm:w-auto"
            >
              Sign in with Shopify
            </a>
          ) : (
            <button
              type="button"
              onClick={() => setAuthOpen(true)}
              className="w-full rounded-full bg-coal px-7 py-3 text-sm font-semibold text-cream transition-colors hover:bg-maroon sm:w-auto"
            >
              Sign in to view orders
            </button>
          )}
          <Link
            href="/collections/all"
            className="w-full rounded-full border border-line bg-white px-6 py-3 text-sm font-medium text-ink transition-colors hover:border-maroon hover:text-maroon sm:w-auto"
          >
            Browse catalog
          </Link>
        </div>

        <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="mt-8 mx-auto max-w-xl rounded-3xl border border-line bg-cream-card p-8 text-center sm:p-12">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sand text-maroon">
          <StepIcon kind="processed" className="h-7 w-7" />
        </div>
        <h2 className="mt-5 font-sans text-2xl font-bold text-ink">
          No orders yet{user?.name ? `, ${user.name.split(" ")[0]}` : ""}
        </h2>
        <p className="mt-2 text-sm text-clay">
          Once you place an order, it will appear right here with live status
          updates — just like Flipkart or Zomato.
        </p>
        <Link
          href="/collections/all"
          className="mt-6 inline-block rounded-full bg-coal px-7 py-3 text-sm font-semibold text-cream transition-colors hover:bg-maroon"
        >
          Start shopping
        </Link>
      </div>
    );
  }

  const active =
    orders.find((o) => o.id === selectedId) ?? orders[0];
  const stageIndex = getStageIndex(active);
  const activeBadge = getStatusBadge(active);
  const progressPct = Math.round((stageIndex / (TIMELINE_STEPS.length - 1)) * 100);

  return (
    <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[360px_1fr] lg:items-start">
      {/* Left: All Orders List (Card Style like Ref #1) */}
      <aside className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-clay">
            Your Orders ({orders.length})
          </h2>
          <span className="text-[11px] text-clay">Tap to track</span>
        </div>

        <div className="space-y-3">
          {orders.map((order) => {
            const isSelected = order.id === active.id;
            const badge = getStatusBadge(order);
            return (
              <button
                key={order.id}
                type="button"
                onClick={() => setSelectedId(order.id)}
                className={`w-full rounded-2xl border bg-cream-card p-4 text-left transition-all ${
                  isSelected
                    ? "border-maroon bg-white shadow-[0_12px_30px_-18px_rgba(90,30,25,0.35)] ring-1 ring-maroon/20"
                    : "border-line hover:border-maroon/40 hover:bg-white"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-sans text-sm font-bold text-ink">
                      Order {order.name}
                    </p>
                    <p className="mt-0.5 text-[11px] text-clay">
                      {formatDate(order.processedAt)} · {order.itemCount}{" "}
                      {order.itemCount === 1 ? "item" : "items"}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${badge.classes}`}
                  >
                    {badge.label}
                  </span>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-line/70 pt-3">
                  <span className="text-sm font-semibold text-ink">
                    {inr(order.total)}
                  </span>
                  <span
                    className={`rounded-full px-3.5 py-1 text-[11px] font-semibold transition-colors ${
                      isSelected
                        ? "bg-coal text-cream"
                        : "border border-line bg-cream text-ink"
                    }`}
                  >
                    View Status
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Right: Live Order Tracking Detail (Ref #2 + Ref #3) */}
      <div className="space-y-5">
        {/* Header Summary Card */}
        <section className="rounded-3xl border border-line bg-white p-5 shadow-[0_8px_28px_-18px_rgba(22,18,16,0.16)] sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-sans text-xl font-bold tracking-tight text-ink sm:text-2xl">
                  Order {active.name}
                </h2>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${activeBadge.classes}`}
                >
                  {activeBadge.label}
                </span>
              </div>
              <p className="mt-1 text-xs text-clay">
                Placed on {formatDate(active.processedAt)} · {active.itemCount}{" "}
                {active.itemCount === 1 ? "item" : "items"} ·{" "}
                <strong className="font-semibold text-ink">
                  {inr(active.total)}
                </strong>
              </p>
            </div>

            {active.statusUrl && (
              <a
                href={active.statusUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-cream-card px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-maroon hover:bg-maroon hover:text-cream"
              >
                Live courier link ↗
              </a>
            )}
          </div>
        </section>

        {/* Horizontal Delivery Progress Bar (Ref #2) */}
        <section className="rounded-3xl border border-line bg-white p-5 shadow-[0_8px_28px_-18px_rgba(22,18,16,0.16)] sm:p-6">
          <p className="text-sm font-bold text-ink">Delivery Progress</p>
          <p className="mt-0.5 text-[11px] text-clay">
            Payment status: {active.financialStatus || "Confirmed"}
          </p>

          <div className="relative mt-6">
            {/* Base track */}
            <div className="absolute left-[10%] right-[10%] top-[14px] h-[3px] rounded-full bg-line" />
            {/* Completed progress */}
            <div
              className="absolute left-[10%] top-[14px] h-[3px] rounded-full bg-emerald-600 transition-all duration-500"
              style={{ width: `${Math.round(progressPct * 0.8)}%` }}
            />

            <div className="relative grid grid-cols-4 gap-2 text-center">
              {TIMELINE_STEPS.map((step, idx) => {
                const state = stepState(idx, stageIndex);
                return (
                  <div key={step.short} className="flex flex-col items-center">
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                        state === "done" || state === "current"
                          ? "bg-emerald-600 text-white shadow-xs"
                          : "bg-sand text-clay"
                      }`}
                    >
                      {state === "done" || state === "current" ? "✓" : "•"}
                    </span>
                    <span
                      className={`mt-2 text-[11px] font-semibold ${
                        state === "upcoming" ? "text-clay" : "text-ink"
                      }`}
                    >
                      {step.short}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Vertical Order Status Cards (Ref #3) */}
        <section className="rounded-3xl border border-line bg-white p-5 shadow-[0_8px_28px_-18px_rgba(22,18,16,0.16)] sm:p-6">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink">
            Order Status
          </p>

          <div className="mt-5 space-y-3">
            {TIMELINE_STEPS.map((step, idx) => {
              const state = stepState(idx, stageIndex);
              const isLast = idx === TIMELINE_STEPS.length - 1;
              const isDone = state === "done";
              const isCurrent = state === "current";
              const activeRow = isDone || isCurrent;

              return (
                <div
                  key={step.label}
                  className="grid grid-cols-[1fr_36px] items-center gap-3"
                >
                  {/* Step pill card */}
                  <div
                    className={`flex items-center gap-3.5 rounded-2xl px-4 py-3.5 transition-colors ${
                      activeRow
                        ? "bg-emerald-50/90 text-emerald-950"
                        : "bg-sand/55 text-clay"
                    }`}
                  >
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                        isCurrent
                          ? "bg-emerald-600 text-white"
                          : isDone
                          ? "bg-emerald-200/80 text-emerald-800"
                          : "bg-white/70 text-clay"
                      }`}
                    >
                      <StepIcon kind={step.kind} className="h-5 w-5" />
                    </span>

                    <div className="min-w-0">
                      <p className="text-[11px] font-medium opacity-75">
                        {step.top}
                      </p>
                      <p
                        className={`text-sm font-bold leading-tight ${
                          activeRow ? "text-emerald-950" : "text-ink/60"
                        }`}
                      >
                        {step.label}
                      </p>
                      <p className="mt-0.5 text-[11px] opacity-75">
                        {step.desc}
                      </p>
                    </div>
                  </div>

                  {/* Vertical right-side checkmark rail */}
                  <div className="relative flex h-full items-center justify-center">
                    {!isLast && (
                      <span
                        aria-hidden="true"
                        className={`absolute top-1/2 h-[calc(100%+12px)] w-1 rounded-full ${
                          isDone ? "bg-emerald-200" : "bg-line/70"
                        }`}
                      />
                    )}
                    <span
                      className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                        isCurrent
                          ? "bg-emerald-600 text-white ring-4 ring-emerald-100"
                          : isDone
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-line/70 text-transparent"
                      }`}
                    >
                      ✓
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Help Card */}
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-cream-card px-5 py-4">
          <div>
            <p className="text-sm font-semibold text-ink">
              Need help with Order {active.name}?
            </p>
            <p className="text-xs text-clay">
              Our support team is happy to help with shipping or delivery updates.
            </p>
          </div>
          <Link
            href="/pages/contact-us"
            className="rounded-full border border-ink/20 bg-white px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-maroon hover:bg-maroon hover:text-cream"
          >
            Contact support
          </Link>
        </section>
      </div>
    </div>
  );
}
