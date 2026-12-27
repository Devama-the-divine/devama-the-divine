"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { IconBag, IconHeart } from "@/components/icons";
import { useWishlist, type WishlistItem } from "@/components/wishlist-provider";
import { useCart } from "@/components/cart-provider";
import { useAuth } from "@/components/auth-provider";
import { inr } from "@/lib/format";

function WishlistCard({
  item,
  onRemove,
}: {
  item: WishlistItem;
  onRemove: () => void;
}) {
  const cart = useCart();
  const [added, setAdded] = useState(false);

  const discountPct =
    item.compareAt && item.compareAt > item.price
      ? Math.round(((item.compareAt - item.price) / item.compareAt) * 100)
      : 0;

  const handleAdd = () => {
    cart.add(
      {
        handle: item.handle,
        title: item.title,
        price: item.price,
        compareAt: item.compareAt,
        image: item.image,
        alt: item.alt || item.title,
        category: item.category,
        variantId: item.variantId,
      },
      1
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-line/70 bg-white shadow-[0_6px_24px_-16px_rgba(22,18,16,0.14)] transition-transform duration-200 hover:-translate-y-0.5">
      {/* Clean top image area */}
      <Link
        href={`/products/${item.handle}`}
        className="relative aspect-square w-full overflow-hidden bg-sand/30"
      >
        <Image
          src={item.image}
          alt={item.alt || item.title}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 30vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {discountPct > 0 && (
          <span className="absolute right-3 top-3 rounded-full border border-line/70 bg-white/95 px-2.5 py-0.5 text-[10px] font-semibold text-ink shadow-2xs">
            -{discountPct}%
          </span>
        )}
      </Link>

      {/* Warm beige bottom info bar matching Marvé reference */}
      <div className="flex flex-1 flex-col bg-sand/55 px-4 py-3.5">
        <p className="text-[11px] font-medium text-clay">{item.category}</p>
        <Link
          href={`/products/${item.handle}`}
          className="mt-0.5 line-clamp-1 font-sans text-sm font-semibold text-ink hover:text-maroon"
        >
          {item.title}
        </Link>

        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-bold text-ink">
              {inr(item.price)}
            </span>
            {item.compareAt && item.compareAt > item.price && (
              <span className="text-[11px] text-clay line-through">
                {inr(item.compareAt)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onRemove}
              aria-label={`Remove ${item.title} from wishlist`}
              className="flex h-7 w-7 items-center justify-center rounded-full text-maroon transition-transform hover:scale-110"
            >
              <IconHeart className="h-4 w-4 fill-current" />
            </button>
            <button
              type="button"
              onClick={handleAdd}
              aria-label={`Add ${item.title} to cart`}
              className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors ${
                added
                  ? "bg-maroon text-cream"
                  : "text-ink/80 hover:bg-coal hover:text-cream"
              }`}
            >
              {added ? "✓" : <IconBag className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function WishlistPage() {
  const { items, remove } = useWishlist();
  const { ready, isLoggedIn, ssoEnabled } = useAuth();

  return (
    <main className="min-h-screen bg-cream">
      <div className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6 sm:pt-10 lg:px-8">
        <nav aria-label="Breadcrumb" className="text-[11px] text-clay sm:text-xs">
          <Link href="/" className="hover:text-maroon">
            Home
          </Link>
          <span className="px-1.5 text-clay/60">/</span>
          <Link href="/collections/all" className="hover:text-maroon">
            Catalog
          </Link>
          <span className="px-1.5 text-clay/60">/</span>
          <span className="text-ink/80">Favorites</span>
        </nav>

        <header className="mt-4">
          <h1 className="font-sans text-3xl font-bold tracking-[-0.03em] text-ink sm:text-4xl">
            Favorites
          </h1>
          <p className="mt-1 text-xs font-medium text-clay">
            {items.length} {items.length === 1 ? "Product" : "Products"}
          </p>
        </header>

        {ready && !isLoggedIn ? (
          <div className="mt-10 rounded-3xl border border-line bg-white px-6 py-16 text-center shadow-[0_6px_24px_-16px_rgba(22,18,16,0.1)]">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-sand text-maroon">
              <IconHeart className="h-5 w-5" />
            </span>
            <h2 className="mt-4 font-sans text-xl font-bold text-ink">
              Sign in to view your favorites
            </h2>
            <p className="mx-auto mt-2 max-w-sm text-sm text-clay">
              Keep your saved sacred pieces safe across devices by signing in.
            </p>
            <div className="mt-6 flex items-center justify-center gap-3">
              {ssoEnabled ? (
                <a
                  href="/api/auth/login"
                  className="rounded-full bg-coal px-6 py-2.5 text-xs font-semibold text-cream transition-colors hover:bg-maroon"
                >
                  Sign in with Shopify
                </a>
              ) : (
                <Link
                  href="/login"
                  className="rounded-full bg-coal px-6 py-2.5 text-xs font-semibold text-cream transition-colors hover:bg-maroon"
                >
                  Sign in
                </Link>
              )}
              <Link
                href="/collections/all"
                className="rounded-full border border-line px-5 py-2.5 text-xs font-medium text-ink hover:border-maroon hover:text-maroon"
              >
                Browse catalog
              </Link>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-dashed border-line bg-white px-6 py-16 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-sand text-maroon">
              <IconHeart className="h-5 w-5" />
            </span>
            <h2 className="mt-4 font-sans text-xl font-bold text-ink">
              No favorites yet
            </h2>
            <p className="mx-auto mt-2 max-w-sm text-sm text-clay">
              Tap the heart icon on any product to save it here.
            </p>
            <Link
              href="/collections/all"
              className="mt-6 inline-block rounded-full bg-coal px-6 py-2.5 text-xs font-semibold text-cream transition-colors hover:bg-maroon"
            >
              Explore catalog
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <WishlistCard
                key={item.handle}
                item={item}
                onRemove={() => remove(item.handle)}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
