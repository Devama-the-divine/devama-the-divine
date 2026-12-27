"use client";

import { useState } from "react";
import Image from "next/image";
import type { ProductFull } from "@/lib/shopify";
import { inr } from "@/lib/format";
import {
  getDescriptionSummary,
  parseProductDescription,
  stripEmojis,
} from "@/lib/description";
import { useCart } from "@/components/cart-provider";
import { useWishlist, toWishlistItem } from "@/components/wishlist-provider";
import DeliveryCheck from "@/components/pdp/delivery-check";

export default function ProductHero({ product }: { product: ProductFull }) {
  const images =
    product.images?.length > 0
      ? product.images
      : [{ url: product.image, alt: product.title }];

  const [activeImg, setActiveImg] = useState(0);
  const [pack, setPack] = useState<1 | 2>(1);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const cart = useCart();
  const { has, toggle } = useWishlist();
  const saved = has(product.handle);

  const inStock = product.availableForSale !== false;
  const totalQty = qty * pack;
  const savings =
    product.compareAt && product.compareAt > product.price
      ? product.compareAt - product.price
      : 0;

  const handleAdd = () => {
    if (!inStock) return;
    cart.add(
      {
        handle: product.handle,
        title: product.title,
        price: product.price,
        compareAt: product.compareAt,
        image: product.image,
        alt: images[0]?.alt ?? product.title,
        category: product.category,
        variantId: product.variantId,
      },
      totalQty
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };

  const current = images[activeImg] ?? images[0];
  const parsedBlocks = parseProductDescription(
    product.description,
    product.descriptionHtml
  );
  const summary =
    getDescriptionSummary(parsedBlocks, 200) ||
    stripEmojis(product.description).slice(0, 200);

  return (
    <div className="mt-5 grid grid-cols-1 gap-8 lg:grid-cols-[1.08fr_1fr] lg:items-start lg:gap-14">
      {/* ── Left: Rounded Main Gallery + Crisp Thumbnail Strip ── */}
      <div>
        <div className="relative aspect-square w-full overflow-hidden rounded-3xl bg-sand shadow-[0_8px_30px_-16px_rgba(22,18,16,0.18)]">
          <Image
            src={current.url}
            alt={current.alt || product.title}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 52vw"
            className="object-cover object-center transition-transform duration-500 hover:scale-[1.03]"
          />
          <button
            type="button"
            onClick={() => toggle(toWishlistItem(product))}
            aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
            className={`absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-md transition-all ${
              saved
                ? "border-maroon bg-maroon text-cream"
                : "border-white/40 bg-white/80 text-ink hover:bg-white"
            }`}
          >
            <svg
              viewBox="0 0 24 24"
              fill={saved ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth={1.8}
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path d="M12 21s-7-4.5-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.5-9.5 9-9.5 9z" />
            </svg>
          </button>
        </div>

        {/* Thumbnail row */}
        {images.length > 1 && (
          <div className="mt-3.5 grid grid-cols-4 gap-3">
            {images.slice(0, 4).map((img, idx) => {
              const isSelected = idx === activeImg;
              return (
                <button
                  key={`${img.url}-${idx}`}
                  type="button"
                  onClick={() => setActiveImg(idx)}
                  aria-label={`View image ${idx + 1}`}
                  className={`relative aspect-square overflow-hidden rounded-2xl bg-sand transition-all ${
                    isSelected
                      ? "ring-2 ring-coal ring-offset-2 ring-offset-cream"
                      : "opacity-80 hover:opacity-100"
                  }`}
                >
                  <Image
                    src={img.url}
                    alt={img.alt || product.title}
                    fill
                    sizes="160px"
                    className="object-cover"
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Right: Modern High-Converting Product Info Stack ── */}
      <div className="lg:pt-4">
        {/* Rating / Verification Row */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span
            aria-label="4.9 out of 5 stars"
            className="tracking-[0.08em] text-terracotta"
          >
            ★★★★★
          </span>
          <span className="font-semibold text-ink">4.9</span>
          <span className="text-clay">· Certified &amp; Energised</span>
        </div>

        {/* Bold Tight Display Title */}
        <h1 className="mt-3 font-sans text-3xl font-bold leading-[1.06] tracking-[-0.03em] text-ink sm:text-4xl lg:text-[46px]">
          {product.title}
        </h1>

        {/* Clean concise description */}
        {summary && (
          <p className="mt-4 max-w-lg text-sm font-normal leading-relaxed text-clay">
            {summary}
          </p>
        )}

        {/* Price + Savings / Gift Badge */}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <span className="font-sans text-3xl font-bold tracking-tight text-ink">
            {inr(product.price)}
          </span>
          {product.compareAt && (
            <span className="text-sm text-clay line-through">
              {inr(product.compareAt)}
            </span>
          )}
          <span className="inline-flex items-center rounded-full bg-gold/90 px-3 py-1 text-[11px] font-semibold text-maroon-dark">
            {savings > 0 ? `Save ${inr(savings)}` : "Free gift over ₹499"}
          </span>
        </div>

        {/* Authenticity Scale (editorial horizontal dot bar) */}
        <div className="mt-6">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-clay">
              Authenticity:{" "}
              <strong className="font-semibold text-ink">Lab-Certified</strong>
            </span>
            <a
              href="#details"
              className="font-medium text-clay underline underline-offset-2 hover:text-maroon"
            >
              How we verify
            </a>
          </div>

          <div className="relative mt-2.5 flex h-5 items-center">
            <div className="h-[2px] w-full rounded-full bg-line" />
            <div className="absolute left-0 h-[2px] w-[78%] rounded-full bg-terracotta" />
            {[0, 25, 50, 75, 100].map((pct) => (
              <span
                key={pct}
                style={{ left: `${pct}%` }}
                className={`absolute -translate-x-1/2 rounded-full ${
                  pct === 75
                    ? "h-4 w-4 border-[3px] border-terracotta bg-cream-card shadow-xs"
                    : pct < 75
                    ? "h-1.5 w-1.5 bg-terracotta"
                    : "h-1.5 w-1.5 bg-line"
                }`}
              />
            ))}
          </div>

          <div className="mt-1 flex items-center justify-between text-[10px] text-clay/80">
            <span>Natural harvest</span>
            <span>Mantra energised</span>
          </div>
        </div>

        {/* 2-Card Pack Selector (One piece vs. Set of 2) */}
        <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setPack(1)}
            className={`flex items-center justify-between rounded-2xl border-2 px-4 py-3.5 text-left transition-all ${
              pack === 1
                ? "border-coal bg-cream-card shadow-xs"
                : "border-line bg-cream-card/60 hover:border-ink/30"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <span
                className={`flex h-4 w-4 items-center justify-center rounded-full border-2 ${
                  pack === 1 ? "border-coal" : "border-clay/50"
                }`}
              >
                {pack === 1 && (
                  <span className="h-2 w-2 rounded-full bg-coal" />
                )}
              </span>
              <span className="text-xs font-semibold text-ink">
                Single piece
              </span>
            </span>
            <span className="text-sm font-bold text-ink">
              {inr(product.price)}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setPack(2)}
            className={`flex items-center justify-between rounded-2xl border-2 px-4 py-3.5 text-left transition-all ${
              pack === 2
                ? "border-coal bg-cream-card shadow-xs"
                : "border-line bg-cream-card/60 hover:border-ink/30"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <span
                className={`flex h-4 w-4 items-center justify-center rounded-full border-2 ${
                  pack === 2 ? "border-coal" : "border-clay/50"
                }`}
              >
                {pack === 2 && (
                  <span className="h-2 w-2 rounded-full bg-coal" />
                )}
              </span>
              <span>
                <span className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                  Pair of 2
                  <span className="rounded-full bg-maroon px-1.5 py-0.5 text-[9px] font-bold text-cream">
                    GIFT+
                  </span>
                </span>
                <span className="block text-[10px] text-clay">
                  Includes free sacred gift
                </span>
              </span>
            </span>
            <span className="text-sm font-bold text-ink">
              {inr(product.price * 2)}
            </span>
          </button>
        </div>

        {/* Qty Pill Stepper + Full-Width Obsidian Add to Cart */}
        <div className="mt-5 flex items-center gap-3">
          <div className="flex h-12 shrink-0 items-center rounded-full border border-ink/25 bg-cream-card px-2">
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              className="flex h-8 w-8 items-center justify-center rounded-full text-base font-medium text-ink transition-colors hover:bg-sand"
            >
              −
            </button>
            <span className="w-8 text-center text-sm font-semibold text-ink">
              {qty}
            </span>
            <button
              type="button"
              onClick={() => setQty((q) => Math.min(9, q + 1))}
              aria-label="Increase quantity"
              className="flex h-8 w-8 items-center justify-center rounded-full text-base font-medium text-ink transition-colors hover:bg-sand"
            >
              +
            </button>
          </div>

          <button
            type="button"
            disabled={!inStock}
            onClick={handleAdd}
            className={`btn-sheen flex h-12 flex-1 items-center justify-center rounded-full text-sm font-semibold tracking-wide transition-all ${
              !inStock
                ? "cursor-not-allowed bg-line text-clay"
                : added
                ? "bg-maroon text-cream"
                : "bg-coal text-cream hover:bg-maroon"
            }`}
          >
            {!inStock
              ? "Out of stock"
              : added
              ? "Added to cart ✓"
              : `Add to cart · ${inr(product.price * totalQty)}`}
          </button>
        </div>

        {cart.error && (
          <p className="mt-3 text-xs font-medium text-terracotta">
            {cart.error}
          </p>
        )}

        {/* Trust Micro-Row */}
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-medium text-clay">
          <span className="inline-flex items-center gap-1.5">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-3.5 w-3.5 text-ink/70" aria-hidden="true">
              <path d="M3 12h18M12 3l9 9-9 9" />
            </svg>
            Free gift over ₹499
          </span>
          <span className="inline-flex items-center gap-1.5">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-3.5 w-3.5 text-ink/70" aria-hidden="true">
              <path d="M12 3c4 4 6 8 6 12a6 6 0 0 1-12 0c0-4 2-8 6-12z" />
            </svg>
            100% natural materials
          </span>
          <span className="inline-flex items-center gap-1.5">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-3.5 w-3.5 text-ink/70" aria-hidden="true">
              <path d="M12 3l7 3v5c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3z" />
              <path d="M9 12l2 2 4-4" />
            </svg>
            Lab-certified purity
          </span>
        </div>

        {/* Compact Delivery Check */}
        <DeliveryCheck />
      </div>
    </div>
  );
}
