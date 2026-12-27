"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { DemoCartItem } from "@/lib/demo-cart";
import { useCart } from "@/components/cart-provider";
import { inr } from "@/lib/format";

function IconTrash({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M3 6h18" />
      <path d="M8 6V4h8v2" />
      <path d="M6 6l1 14h10l1-14" />
      <path d="M10 11v6M14 11v6" />
    </svg>
  );
}

export default function CartContents({
  initialItems,
}: {
  initialItems: DemoCartItem[];
}) {
  const cart = useCart();
  const items: DemoCartItem[] = cart.ready ? cart.items : initialItems;
  const [voucher, setVoucher] = useState("");
  const [voucherMsg, setVoucherMsg] = useState<string | null>(null);

  const setQty = (handle: string, delta: number) => {
    const current = items.find((i) => i.handle === handle)?.quantity ?? 1;
    cart.updateQty(handle, Math.max(1, current + delta));
  };

  const remove = (handle: string) => cart.remove(handle);

  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const giftThreshold = 499;
  const meetsGift = subtotal > giftThreshold;

  const handleApplyVoucher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!voucher.trim()) {
      setVoucherMsg("Enter a promo code to apply at checkout.");
      return;
    }
    setVoucherMsg(
      `Code "${voucher.trim().toUpperCase()}" noted — apply it on Shopify's secure checkout.`
    );
  };

  return (
    <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[1.85fr_1fr] lg:items-start">
      {/* Left: Clean Bordered Cart Table Card */}
      <div>
        <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-[0_6px_24px_-16px_rgba(22,18,16,0.12)]">
          {/* Table Header (desktop) */}
          <div className="hidden grid-cols-[1fr_140px_110px_64px] items-center border-b border-line/80 px-6 py-4 text-xs font-medium text-clay sm:grid">
            <span>Product</span>
            <span className="text-center">Quantity</span>
            <span className="text-right">Total</span>
            <span className="text-right">Action</span>
          </div>

          {items.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <p className="font-sans text-xl font-semibold text-ink">
                Your cart is empty
              </p>
              <p className="mt-2 text-sm text-clay">
                Add sacred essentials from the catalog to get started.
              </p>
              <Link
                href="/collections/all"
                className="mt-6 inline-block rounded-full bg-coal px-7 py-2.5 text-xs font-semibold text-cream transition-colors hover:bg-maroon"
              >
                Explore catalog
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-line/70">
              {items.map((item) => (
                <li
                  key={item.handle}
                  className="grid grid-cols-1 items-center gap-4 px-5 py-5 sm:grid-cols-[1fr_140px_110px_64px] sm:px-6"
                >
                  {/* Product cell */}
                  <div className="flex min-w-0 items-center gap-4">
                    <Link
                      href={`/products/${item.handle}`}
                      className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-sand/70 sm:h-[72px] sm:w-[72px]"
                    >
                      <Image
                        src={item.image}
                        alt={item.alt}
                        fill
                        sizes="72px"
                        className="object-cover"
                      />
                    </Link>
                    <div className="min-w-0">
                      <Link
                        href={`/products/${item.handle}`}
                        className="line-clamp-2 text-sm font-semibold text-ink hover:text-maroon"
                      >
                        {item.title}
                      </Link>
                      <p className="mt-0.5 truncate text-xs text-clay">
                        {item.category} · {inr(item.price)}
                      </p>
                    </div>
                  </div>

                  {/* Mobile row wrapper / Desktop separate columns */}
                  <div className="flex items-center justify-between gap-4 sm:contents">
                    {/* Quantity Pill Stepper */}
                    <div className="flex sm:justify-center">
                      <div className="inline-flex h-9 items-center rounded-full border border-line bg-white px-1.5">
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${item.title}`}
                          onClick={() => setQty(item.handle, 1)}
                          className="flex h-6 w-6 items-center justify-center rounded-full text-sm text-ink transition-colors hover:bg-sand"
                        >
                          +
                        </button>
                        <span className="w-7 text-center text-xs font-semibold text-ink">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${item.title}`}
                          onClick={() => setQty(item.handle, -1)}
                          disabled={item.quantity <= 1}
                          className="flex h-6 w-6 items-center justify-center rounded-full text-sm text-ink transition-colors hover:bg-sand disabled:cursor-not-allowed disabled:text-clay/35"
                        >
                          −
                        </button>
                      </div>
                    </div>

                    {/* Line Total */}
                    <div className="text-right">
                      <p className="text-sm font-bold text-ink">
                        {inr(item.price * item.quantity)}
                      </p>
                      {item.compareAt && (
                        <p className="text-[11px] text-clay line-through">
                          {inr(item.compareAt * item.quantity)}
                        </p>
                      )}
                    </div>

                    {/* Remove Action */}
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => remove(item.handle)}
                        aria-label={`Remove ${item.title}`}
                        className="flex h-8 w-8 items-center justify-center rounded-full text-ink/70 transition-colors hover:bg-sand hover:text-maroon"
                      >
                        <IconTrash className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Bottom action row */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/collections/all"
            className="rounded-full bg-coal px-7 py-2.5 text-xs font-semibold text-cream transition-colors hover:bg-maroon"
          >
            Continue Shopping
          </Link>

          {meetsGift && (
            <p className="text-xs font-medium text-maroon">
              Free sacred gift unlocked (orders over {inr(giftThreshold)})
            </p>
          )}
        </div>
      </div>

      {/* Right: Order Summary Card */}
      <aside className="rounded-3xl border border-line bg-white p-6 shadow-[0_6px_24px_-16px_rgba(22,18,16,0.12)] sm:p-7 lg:sticky lg:top-28">
        <h2 className="font-sans text-base font-bold text-ink">
          Order Summary
        </h2>

        {/* Discount voucher pill row */}
        <form onSubmit={handleApplyVoucher} className="mt-5 flex items-center gap-2">
          <input
            type="text"
            value={voucher}
            onChange={(e) => {
              setVoucher(e.target.value);
              setVoucherMsg(null);
            }}
            placeholder="Discount voucher"
            className="min-w-0 flex-1 rounded-full border border-line bg-cream-card/50 px-4 py-2 text-xs text-ink outline-none placeholder:text-clay/65 focus:border-gold-deep focus:bg-white"
          />
          <button
            type="submit"
            className="shrink-0 rounded-full border border-ink/25 bg-white px-5 py-2 text-xs font-semibold text-ink transition-colors hover:border-maroon hover:bg-maroon hover:text-cream"
          >
            Apply
          </button>
        </form>
        {voucherMsg && (
          <p className="mt-2 text-[11px] leading-snug text-clay">{voucherMsg}</p>
        )}

        {/* Totals breakdown */}
        <div className="mt-6 space-y-2.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-clay">Sub Total</span>
            <span className="font-semibold text-ink">{inr(subtotal)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-clay">Delivery fee</span>
            <span className="font-medium text-ink">At checkout</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-clay">Taxes</span>
            <span className="font-medium text-ink">At checkout</span>
          </div>
        </div>

        <div className="my-5 border-t border-line/80" />

        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-ink">Total</span>
          <span className="font-sans text-xl font-bold text-ink">
            {inr(subtotal)}
          </span>
        </div>

        {/* Purity / Guarantee note */}
        <div className="mt-5 flex items-start gap-2 text-[11px] leading-snug text-clay">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.6}
            className="mt-0.5 h-4 w-4 shrink-0 text-ink/70"
            aria-hidden="true"
          >
            <path d="M12 3l7 3v5c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3z" />
            <path d="M9 12l2 2 4-4" />
          </svg>
          <span>
            Lab-certified purity &amp; secure payment.{" "}
            <Link
              href="/policies/refund-policy"
              className="font-medium text-ink underline underline-offset-2 hover:text-maroon"
            >
              Details
            </Link>
          </span>
        </div>

        {!meetsGift && items.length > 0 && (
          <p className="mt-3 rounded-xl bg-sand/60 px-3.5 py-2 text-[11px] text-clay">
            Add {inr(Math.max(giftThreshold + 1 - subtotal, 0))} more for a free
            sacred gift.
          </p>
        )}

        <a
          href={cart.checkoutUrl || "#"}
          aria-disabled={items.length === 0}
          className={`btn-sheen mt-6 flex w-full items-center justify-center rounded-full py-3.5 text-xs font-semibold tracking-wide transition-colors ${
            items.length === 0
              ? "pointer-events-none bg-line text-clay"
              : "bg-coal text-cream hover:bg-maroon"
          }`}
        >
          Checkout Now
        </a>

        {cart.mode === "shopify" && (
          <p className="mt-3 text-center text-[10px] leading-relaxed text-clay/80">
            Completed securely on Shopify Checkout.
          </p>
        )}
      </aside>
    </div>
  );
}
