"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { inr } from "@/lib/format";
import { useCart } from "@/components/cart-provider";

type SortKey = "featured" | "price-asc" | "price-desc" | "name-asc";

const PRICE_BUCKETS = [
  { id: "under-500", label: "Under ₹500", min: 0, max: 499 },
  { id: "500-799", label: "₹500 to ₹799", min: 500, max: 799 },
  { id: "800-1499", label: "₹800 to ₹1,499", min: 800, max: 1499 },
  { id: "1500-plus", label: "Over ₹1,500", min: 1500, max: Infinity },
];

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

export default function HollisCatalog({
  products,
  initialQuery = "",
  title = "Sacred Catalog",
  subtitle = "Rudraksha, Karungali, bracelets, and consecrated potalis for daily practice — filtered by category, price, and availability.",
  breadcrumb = "All Sacred Pieces",
  initialCategory,
}: {
  products: Product[];
  initialQuery?: string;
  title?: string;
  subtitle?: string;
  breadcrumb?: string;
  initialCategory?: string;
}) {
  const cart = useCart();
  const [selectedCats, setSelectedCats] = useState<string[]>(
    initialCategory ? [initialCategory] : []
  );
  const [selectedPrices, setSelectedPrices] = useState<string[]>([]);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState<SortKey>("featured");
  const [addedId, setAddedId] = useState<string | null>(null);
  const [query, setQuery] = useState(initialQuery);

  const matchesQuery = (p: Product) => {
    if (!query.trim()) return true;
    const q = query.trim().toLowerCase();
    return (
      p.title.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      categoryGroup(p.category, p.title).toLowerCase().includes(q)
    );
  };

  const matchesPrice = (p: Product) => {
    if (selectedPrices.length === 0) return true;
    return selectedPrices.some((id) => {
      const b = PRICE_BUCKETS.find((x) => x.id === id);
      return b ? p.price >= b.min && p.price <= b.max : true;
    });
  };

  const matchesCat = (p: Product) => {
    if (selectedCats.length === 0) return true;
    return selectedCats.includes(categoryGroup(p.category, p.title));
  };

  const matchesStock = (p: Product) => {
    if (!inStockOnly) return true;
    return p.availableForSale !== false;
  };

  // All possible category keys (always keep chips visible in stable order)
  const allCategoryKeys = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of products) {
      const g = categoryGroup(p.category, p.title);
      map.set(g, (map.get(g) ?? 0) + 1);
    }
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([cat]) => cat);
  }, [products]);

  // Dynamic faceted category counts (respects search, price, and stock)
  const categoryCounts = useMemo(() => {
    const base = products.filter(
      (p) => matchesQuery(p) && matchesPrice(p) && matchesStock(p)
    );
    const map = new Map<string, number>();
    for (const cat of allCategoryKeys) map.set(cat, 0);
    for (const p of base) {
      const g = categoryGroup(p.category, p.title);
      map.set(g, (map.get(g) ?? 0) + 1);
    }
    return allCategoryKeys.map((cat) => [cat, map.get(cat) ?? 0] as [string, number]);
  }, [products, allCategoryKeys, query, selectedPrices, inStockOnly]);

  // Dynamic faceted price bucket counts (respects search, category, and stock)
  const priceCounts = useMemo(() => {
    const base = products.filter(
      (p) => matchesQuery(p) && matchesCat(p) && matchesStock(p)
    );
    return PRICE_BUCKETS.map((b) => ({
      ...b,
      count: base.filter((p) => p.price >= b.min && p.price <= b.max).length,
    }));
  }, [products, query, selectedCats, inStockOnly]);

  const maxPriceCount = Math.max(1, ...priceCounts.map((b) => b.count));

  // Dynamic faceted in-stock count (respects search, category, and price)
  const inStockCount = useMemo(() => {
    return products.filter(
      (p) =>
        matchesQuery(p) &&
        matchesCat(p) &&
        matchesPrice(p) &&
        p.availableForSale !== false
    ).length;
  }, [products, query, selectedCats, selectedPrices]);

  // Filtered + sorted products
  const filtered = useMemo(() => {
    const list = products.filter(
      (p) =>
        matchesQuery(p) &&
        matchesCat(p) &&
        matchesPrice(p) &&
        matchesStock(p)
    );

    if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
    if (sort === "name-asc") list.sort((a, b) => a.title.localeCompare(b.title));

    return list;
  }, [products, query, selectedCats, selectedPrices, inStockOnly, sort]);

  const toggleCat = (cat: string) =>
    setSelectedCats((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );

  const togglePrice = (id: string) =>
    setSelectedPrices((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );

  const clearAll = () => {
    setSelectedCats([]);
    setSelectedPrices([]);
    setInStockOnly(false);
    setQuery("");
  };

  const hasFilters =
    selectedCats.length > 0 ||
    selectedPrices.length > 0 ||
    inStockOnly ||
    Boolean(query.trim());

  const spotlight = products[0];

  const handleQuickAdd = (p: Product) => {
    cart.add(
      {
        handle: p.handle,
        title: p.title,
        price: p.price,
        compareAt: p.compareAt,
        image: p.image,
        alt: p.alt,
        category: p.category,
        variantId: p.variantId,
      },
      1
    );
    setAddedId(p.id);
    setTimeout(() => setAddedId((cur) => (cur === p.id ? null : cur)), 1500);
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-20 pt-6 sm:px-6 lg:px-8">
      {/* ── Top Editorial Header Band ── */}
      <div className="mb-8 grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <nav
            aria-label="Breadcrumb"
            className="text-xs text-clay"
          >
            <Link href="/" className="hover:text-maroon">
              Shop
            </Link>
            <span className="px-1.5 text-clay/60">/</span>
            <span className="text-ink/80">{breadcrumb}</span>
          </nav>

          <h1 className="mt-3 font-sans text-5xl font-medium tracking-[-0.04em] text-ink sm:text-6xl lg:text-7xl">
            {title}
          </h1>

          <p className="mt-3 max-w-md text-sm font-light leading-relaxed text-clay">
            {subtitle}
          </p>
        </div>

        {/* Right: Floating product preview cluster + spotlight chip */}
        {spotlight && (
          <div className="hidden items-center justify-end gap-5 lg:col-span-6 lg:flex">
            <div className="flex items-end -space-x-6">
              {products.slice(0, 3).map((p, idx) => (
                <div
                  key={p.id}
                  className={`relative overflow-hidden rounded-2xl border border-line/70 bg-cream-card shadow-[0_14px_30px_-14px_rgba(22,18,16,0.28)] ${
                    idx === 1 ? "z-10 h-32 w-32" : "h-24 w-24 opacity-95"
                  }`}
                >
                  <Image
                    src={p.image}
                    alt={p.alt}
                    fill
                    sizes="128px"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>

            <Link
              href={`/products/${spotlight.handle}`}
              className="group flex min-w-[230px] items-center gap-3 rounded-2xl border border-line/80 bg-cream-card p-2.5 pr-3 shadow-[0_16px_38px_-18px_rgba(22,18,16,0.22)] transition-all hover:border-maroon/35 hover:bg-white"
            >
              <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-sand/70">
                <Image
                  src={spotlight.image}
                  alt={spotlight.alt}
                  fill
                  sizes="48px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-ink">
                  {shortTitle(spotlight.title)}
                </p>
                <p className="truncate text-[10px] text-clay">
                  {categoryGroup(spotlight.category, spotlight.title)}
                </p>
                <p className="mt-0.5 text-xs font-semibold text-ink">
                  {inr(spotlight.price)}
                </p>
              </div>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-terracotta text-cream transition-transform group-hover:translate-x-0.5">
                →
              </span>
            </Link>
          </div>
        )}
      </div>

      {/* ── Main 2-Column Layout: Sticky Filters Sidebar + Product Grid ── */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[270px_1fr] lg:items-start">
        {/* Left Rounded Filter Card */}
        <aside className="rounded-3xl border border-line/80 bg-cream-card p-5 shadow-[0_4px_20px_-10px_rgba(22,18,16,0.08)] lg:sticky lg:top-24">
          <div className="flex items-center justify-between">
            <h2 className="font-sans text-sm font-semibold text-ink">Filters</h2>
            {hasFilters && (
              <button
                type="button"
                onClick={clearAll}
                className="text-[11px] font-medium text-maroon hover:underline"
              >
                Clear
              </button>
            )}
          </div>

          {/* Inline quick search */}
          <div className="mt-4">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search pieces…"
              className="w-full rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink outline-none placeholder:text-clay/60 focus:border-gold-deep"
            />
          </div>

          {/* Category pill chips with counts */}
          <div className="mt-5">
            <p className="text-[11px] font-medium text-clay">Category</p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {categoryCounts.map(([cat, count]) => {
                const active = selectedCats.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => toggleCat(cat)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium transition-colors ${
                      active
                        ? "border-coal bg-coal text-cream"
                        : "border-line bg-white text-ink hover:border-maroon/40"
                    }`}
                  >
                    <span>{cat}</span>
                    <span
                      className={`text-[10px] ${
                        active ? "text-cream/70" : "text-clay/70"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Price distribution bar chart */}
          <div className="mt-6">
            <p className="text-[11px] font-medium text-clay">Price</p>
            <div className="mt-2.5 space-y-2">
              {priceCounts.map((b) => {
                const active = selectedPrices.includes(b.id);
                const pct = Math.round((b.count / maxPriceCount) * 100);
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => togglePrice(b.id)}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-1.5 py-1 text-left transition-colors ${
                      active ? "bg-sand" : "hover:bg-sand/50"
                    }`}
                  >
                    <span
                      className={`w-[86px] shrink-0 text-[11px] ${
                        active ? "font-semibold text-ink" : "text-ink/80"
                      }`}
                    >
                      {b.label}
                    </span>
                    {/* Hatched track + dark fill */}
                    <div
                      className="relative h-2 flex-1 overflow-hidden rounded-full bg-sand"
                      style={{
                        backgroundImage:
                          "repeating-linear-gradient(-45deg, transparent, transparent 3px, rgba(110,98,89,0.12) 3px, rgba(110,98,89,0.12) 5px)",
                      }}
                    >
                      <div
                        className={`h-full rounded-full transition-all ${
                          active ? "bg-maroon" : "bg-clay/55"
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-5 shrink-0 text-right text-[10px] text-clay">
                      {b.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Availability toggle switch */}
          <div className="mt-6 border-t border-line/70 pt-4">
            <p className="text-[11px] font-medium text-clay">Availability</p>
            <button
              type="button"
              role="switch"
              aria-checked={inStockOnly}
              onClick={() => setInStockOnly((v) => !v)}
              className="mt-2.5 flex w-full items-center justify-between"
            >
              <span className="text-xs font-medium text-ink">
                In stock{" "}
                <span className="ml-1 text-[10px] font-normal text-clay">
                  {inStockCount}
                </span>
              </span>
              <span
                className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                  inStockOnly ? "bg-coal" : "bg-line"
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                    inStockOnly ? "translate-x-[18px]" : "translate-x-1"
                  }`}
                />
              </span>
            </button>
          </div>
        </aside>

        {/* Right Product Grid Column */}
        <div>
          {/* Top toolbar: count + Sort dropdown */}
          <div className="mb-4 flex items-center justify-between gap-4">
            <p className="text-xs font-medium text-clay">
              <strong className="font-semibold text-ink">
                {filtered.length}
              </strong>{" "}
              {filtered.length === 1 ? "product" : "products"}
            </p>

            <label className="inline-flex items-center gap-2 rounded-full border border-line bg-cream-card px-3.5 py-1.5 text-xs text-clay shadow-2xs">
              <span>Sort by</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="bg-transparent font-semibold text-ink outline-none cursor-pointer"
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name-asc">Name: A to Z</option>
              </select>
            </label>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-3xl border border-line bg-cream-card p-14 text-center">
              <p className="font-serif text-3xl text-ink">
                No pieces match these filters
              </p>
              <p className="mt-2 text-sm text-clay">
                Clear your filters to browse the full catalog.
              </p>
              <button
                type="button"
                onClick={clearAll}
                className="mt-5 rounded-full bg-maroon px-6 py-2.5 text-xs font-semibold text-cream hover:bg-maroon-deep"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
              {filtered.map((p) => {
                const inStock = p.availableForSale !== false;
                const isAdded = addedId === p.id;
                return (
                  <article
                    key={p.id}
                    className={`group flex flex-col rounded-2xl border border-line/70 bg-cream-card p-2.5 shadow-[0_4px_16px_-10px_rgba(22,18,16,0.08)] transition-all hover:border-line hover:bg-white hover:shadow-[0_14px_30px_-14px_rgba(22,18,16,0.18)] sm:p-3 ${
                      !inStock ? "opacity-65" : ""
                    }`}
                  >
                    <Link
                      href={`/products/${p.handle}`}
                      className="relative aspect-square w-full overflow-hidden rounded-xl bg-sand/65"
                    >
                      <Image
                        src={p.image}
                        alt={p.alt}
                        fill
                        sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 22vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </Link>

                    <div className="flex flex-1 flex-col px-1 pt-3 pb-1">
                      <Link
                        href={`/products/${p.handle}`}
                        className="line-clamp-1 text-[13px] font-semibold text-ink hover:text-maroon"
                      >
                        {shortTitle(p.title)}
                      </Link>
                      <p className="mt-0.5 line-clamp-1 text-[11px] text-clay">
                        {categoryGroup(p.category, p.title)}
                        {p.options?.[0] ? ` · ${p.options[0]}` : ""}
                      </p>

                      <div className="mt-auto flex items-center justify-between pt-3">
                        <div>
                          <span className="text-sm font-semibold text-ink">
                            {inr(p.price)}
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
                          onClick={() => handleQuickAdd(p)}
                          aria-label={`Add ${p.title} to cart`}
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-medium transition-all ${
                            !inStock
                              ? "border border-line text-fog cursor-not-allowed"
                              : isAdded
                              ? "bg-maroon text-cream scale-105"
                              : "bg-coal text-cream hover:bg-maroon"
                          }`}
                        >
                          {isAdded ? "✓" : "+"}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
