"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { inr } from "@/lib/format";
import { useCart } from "./cart-provider";

function shortTitle(title: string): string {
  return title.split("–")[0].split("-")[0].trim();
}

export default function ShowcaseCard({
  product,
  badge,
  rank,
}: {
  product: Product;
  badge?: string;
  rank?: number;
}) {
  const cart = useCart();
  const [added, setAdded] = useState(false);
  const inStock = product.availableForSale !== false;
  const label = shortTitle(product.title);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!inStock) return;
    cart.add(
      {
        handle: product.handle,
        title: product.title,
        price: product.price,
        compareAt: product.compareAt,
        image: product.image,
        alt: product.alt,
        category: product.category,
        variantId: product.variantId,
      },
      1
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <article className="group flex h-full flex-col rounded-[28px] border border-line/60 bg-white p-2.5 shadow-[0_12px_32px_-20px_rgba(22,18,16,0.22)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_20px_40px_-20px_rgba(22,18,16,0.3)]">
      {/* Inner rounded photo card matching Sienna Brooks reference */}
      <Link
        href={`/products/${product.handle}`}
        className="relative aspect-[4/4.2] w-full overflow-hidden rounded-[20px] bg-sand/50"
      >
        <Image
          src={product.image}
          alt={product.alt}
          fill
          sizes="(max-width: 640px) 78vw, (max-width: 1024px) 45vw, 24vw"
          className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
        />

        {/* Subtle rank / pill badge top-left */}
        {(rank !== undefined || badge) && (
          <div className="absolute left-3 top-3 flex items-center gap-1.5">
            {rank !== undefined && (
              <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-white/90 px-2 text-[11px] font-bold text-ink shadow-xs backdrop-blur-sm">
                #{rank}
              </span>
            )}
            {badge && (
              <span className="inline-flex h-7 items-center rounded-full bg-maroon px-2.5 text-[10px] font-semibold tracking-wide text-cream shadow-xs">
                {badge}
              </span>
            )}
          </div>
        )}
      </Link>

      {/* Clean bottom bar: mini avatar w/ status dot + title/price + dark Add pill */}
      <div className="flex items-center justify-between gap-2.5 px-1.5 pb-1 pt-3">
        <Link
          href={`/products/${product.handle}`}
          className="flex min-w-0 flex-1 items-center gap-2.5"
        >
          <span className="relative h-9 w-9 shrink-0 rounded-full bg-sand/70">
            <Image
              src={product.image}
              alt={label}
              fill
              sizes="36px"
              className="rounded-full object-cover"
            />
            <span
              aria-hidden="true"
              className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white ${
                inStock ? "bg-emerald-500" : "bg-line"
              }`}
            />
          </span>

          <div className="min-w-0">
            <p className="truncate text-[13px] font-semibold leading-tight text-ink group-hover:text-maroon">
              {label}
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-clay">
              {inr(product.price)}
            </p>
          </div>
        </Link>

        <button
          type="button"
          disabled={!inStock}
          onClick={handleQuickAdd}
          aria-label={`Add ${product.title} to cart`}
          className={`shrink-0 rounded-full px-3.5 py-2 text-[11px] font-semibold tracking-wide transition-all ${
            !inStock
              ? "cursor-not-allowed bg-line text-clay"
              : added
              ? "bg-maroon text-cream"
              : "bg-coal text-cream hover:bg-maroon"
          }`}
        >
          {!inStock ? "Sold" : added ? "Added ✓" : "+ Add"}
        </button>
      </div>
    </article>
  );
}
