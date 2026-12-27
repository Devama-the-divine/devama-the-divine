"use client";

import Link from "next/link";
import { useState } from "react";
import AccountSidebar from "@/components/account/account-sidebar";
import { useAuth } from "@/components/auth-provider";
import AuthModal from "@/components/auth-modal";
import { inr } from "@/lib/format";

const STATUSES = [
  { slug: "", label: "All orders" },
  { slug: "UNFULFILLED", label: "Preparing" },
  { slug: "IN_PROGRESS", label: "In progress" },
  { slug: "FULFILLED", label: "Delivered" },
];

function statusLabel(status: string): string {
  const s = status.toUpperCase();
  if (s === "FULFILLED") return "Delivered";
  if (s === "PARTIALLY_FULFILLED" || s === "IN_PROGRESS") return "Dispatched";
  return "Preparing";
}

function statusBadgeClass(status: string): string {
  const s = status.toUpperCase();
  if (s === "FULFILLED") return "bg-maroon/10 text-maroon border-maroon/25";
  if (s === "PARTIALLY_FULFILLED" || s === "IN_PROGRESS")
    return "bg-gold/15 text-maroon-dark border-gold/40";
  return "bg-sand text-ink border-line";
}

export default function OrdersPage() {
  const { ready, isLoggedIn, orders } = useAuth();
  const [filter, setFilter] = useState("");
  const [authOpen, setAuthOpen] = useState(false);

  const visible = filter
    ? orders.filter((o) => o.fulfillmentStatus.toUpperCase() === filter)
    : orders;

  return (
    <main className="min-h-[65vh] bg-cream">
      <div className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 sm:pt-10 lg:px-8">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="text-[11px] text-clay sm:text-xs">
          <Link href="/" className="hover:text-maroon">Home</Link>
          <span className="px-1.5">/</span>
          <Link href="/account" className="hover:text-maroon">Account</Link>
          <span className="px-1.5">/</span>
          <span className="text-ink/70">My orders</span>
        </nav>

        <div className="mt-4">
          <p className="eyebrow text-terracotta">My account</p>
          <h1 className="mt-3 font-serif text-4xl font-medium leading-[1.08] text-ink sm:text-6xl">
            My orders
          </h1>
          <p className="mt-3 max-w-lg text-sm font-light text-clay">
            View your live Shopify order history and track each delivery.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[250px_1fr] lg:gap-10">
          <AccountSidebar active="orders" />

          <div>
            {!ready ? (
              <div className="rounded-2xl border border-line bg-cream-card p-8 text-sm text-clay">
                Loading your orders…
              </div>
            ) : !isLoggedIn ? (
              <div className="flex flex-col items-center rounded-2xl border border-line bg-cream-card px-6 py-14 text-center">
                <h2 className="font-serif text-3xl font-medium text-ink">
                  Sign in to view your orders
                </h2>
                <p className="mt-2 max-w-sm text-sm font-light text-clay">
                  Access your complete Devama order history and live tracking links.
                </p>
                <button
                  type="button"
                  onClick={() => setAuthOpen(true)}
                  className="btn-sheen mt-6 rounded-full bg-maroon px-7 py-3 text-sm font-semibold text-cream hover:bg-maroon-deep"
                >
                  Sign in
                </button>
              </div>
            ) : (
              <>
                {/* Filter chips */}
                <div className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 no-scrollbar sm:mx-0 sm:px-0">
                  {STATUSES.map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      onClick={() => setFilter(s.slug)}
                      className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium transition-colors sm:text-[13px] ${
                        filter === s.slug
                          ? "bg-maroon text-cream"
                          : "border border-line bg-cream-card text-ink/75 hover:border-maroon/50 hover:text-maroon"
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                  <span className="ml-auto shrink-0 text-xs text-clay">
                    {visible.length} {visible.length === 1 ? "order" : "orders"}
                  </span>
                </div>

                {visible.length === 0 ? (
                  <div className="mt-6 flex flex-col items-center rounded-2xl border border-dashed border-line bg-cream-card px-6 py-14 text-center">
                    <p className="font-serif text-2xl font-medium text-ink">
                      No orders found
                    </p>
                    <p className="mt-2 max-w-sm text-sm font-light text-clay">
                      {filter
                        ? "No orders match this status filter."
                        : "Once you place an order, it will appear here automatically."}
                    </p>
                    <Link
                      href="/collections/all"
                      className="btn-sheen mt-6 rounded-full bg-maroon px-6 py-2.5 text-xs font-semibold text-cream hover:bg-maroon-deep"
                    >
                      Explore the collection
                    </Link>
                  </div>
                ) : (
                  <div className="mt-6 space-y-4">
                    {visible.map((order) => {
                      const date = new Date(order.processedAt).toLocaleDateString(
                        "en-IN",
                        { day: "numeric", month: "short", year: "numeric" }
                      );
                      return (
                        <article
                          key={order.id}
                          className="rounded-2xl border border-line bg-cream-card p-5 sm:p-6"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-4">
                            <div>
                              <p className="font-serif text-2xl font-medium text-ink">
                                Order {order.name}
                              </p>
                              <p className="mt-1 text-xs text-clay">
                                Placed on {date} · {order.itemCount}{" "}
                                {order.itemCount === 1 ? "item" : "items"}
                              </p>
                            </div>
                            <span
                              className={`inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-semibold ${statusBadgeClass(order.fulfillmentStatus)}`}
                            >
                              {statusLabel(order.fulfillmentStatus)}
                            </span>
                          </div>

                          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4">
                            <div>
                              <p className="text-[11px] uppercase tracking-wider text-clay">
                                Total ({order.financialStatus.toLowerCase()})
                              </p>
                              <p className="text-base font-semibold text-ink">
                                {inr(order.total)}
                              </p>
                            </div>
                            <a
                              href={order.statusUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-2 rounded-lg border border-line bg-white px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-maroon hover:text-maroon"
                            >
                              View order status ↗
                            </a>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
    </main>
  );
}
