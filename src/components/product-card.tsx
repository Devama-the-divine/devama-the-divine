"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { inr } from "@/lib/format";
import { useCart } from "./cart-provider";
import type { Product } from "@/lib/types";

function categoryGroup(category: string, title = ""): string {
  const hay = `${category} ${title}`.toUpperCase();
  if (hay.includes("RUDRAKSHA") || hay.includes("MUKHI")) return "Rudraksha";
  if (hay.includes("KARUNGALI") || hay.includes("EBONY")) return "Karungali";
  if (hay.includes("POTL") || hay.includes("POTALI")) return "Potali";
  if (hay.includes("BRACELET")) return "Bracelets";
  return "Sacred Pieces";
}

function shortTitle(title: string): string {
  return title.split("–")[0].split("-")[0].trim();
}

export default function ProductCard({
  product,
}: {
  product: Product;
  /** Kept optional for backwards compatibility with existing callers. */
  notePrefix?: string;
}) {
  const cart = useCart();
  const [added, setAdded] = useState(false);

  const inStock = product.availableForSale !== false;

  const handleQuickAdd = () => {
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
    <article
      className={`group flex h-full flex-col rounded-2xl border border-line/70 bg-cream-card p-2.5 shadow-[0_4px_16px_-10px_rgba(22,18,16,0.08)] transition-all hover:border-line hover:bg-white hover:shadow-[0_14px_30px_-14px_rgba(22,18,16,0.18)] sm:p-3 ${
        !inStock ? "opacity-65" : ""
      }`}
    >
      <Link
        href={`/products/${product.handle}`}
        className="relative aspect-square w-full overflow-hidden rounded-xl bg-sand/65"
      >
        <Image
          src={product.image}
          alt={product.alt}
          fill
          sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 22vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </Link>

      <div className="flex flex-1 flex-col px-1 pt-3 pb-1">
        <Link
          href={`/products/${product.handle}`}
          className="line-clamp-1 text-[13px] font-semibold text-ink hover:text-maroon"
        >
          {shortTitle(product.title)}
        </Link>
        <p className="mt-0.5 line-clamp-1 text-[11px] text-clay">
          {categoryGroup(product.category, product.title)}
          {product.options?.[0] ? ` · ${product.options[0]}` : ""}
        </p>

        <div className="mt-auto flex items-center justify-between pt-3">
          <div>
            <span className="text-sm font-semibold text-ink">
              {inr(product.price)}
            </span>
            <span
              className={`ml-2 text-[10px] font-medium ${
                inStock ? "text-clay" : "text-fog"
              }`}
            >
              {inStock ? "In stock" : "Out of stock"}
            </span>
          </div>

          <button
            type="button"
            disabled={!inStock}
            onClick={handleQuickAdd}
            aria-label={`Add ${product.title} to cart`}
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-medium transition-all ${
              !inStock
                ? "cursor-not-allowed border border-line text-fog"
                : added
                ? "scale-105 bg-maroon text-cream"
                : "bg-coal text-cream hover:bg-maroon"
            }`}
          >
            {added ? "✓" : "+"}
          </button>
        </div>
      </div>
    </article>
  );
}
