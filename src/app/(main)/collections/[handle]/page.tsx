import { Suspense } from "react";
import type { Metadata } from "next";
import HollisCatalog from "@/components/collection/hollis-catalog";
import { getProducts } from "@/lib/shopify";

type CollectionMeta = {
  title: string;
  subtitle: string;
  category?: string;
};

const COLLECTION_MAP: Record<string, CollectionMeta> = {
  rudraksha: {
    title: "Rudraksha",
    subtitle:
      "Certified Himalayan Rudraksha beads selected for meditation, focus, and daily spiritual practice.",
    category: "Rudraksha",
  },
  "karungali-ebony": {
    title: "Karungali",
    subtitle:
      "Natural ebony wood malas and beads, crafted for grounding, clarity, and everyday wear.",
    category: "Karungali",
  },
  karungali: {
    title: "Karungali",
    subtitle:
      "Natural ebony wood malas and beads, crafted for grounding, clarity, and everyday wear.",
    category: "Karungali",
  },
  "energised-potali": {
    title: "Energised Potali",
    subtitle:
      "Consecrated ritual potli kits prepared with traditional sacred items and simple placement guidance.",
    category: "Potali",
  },
  potali: {
    title: "Energised Potali",
    subtitle:
      "Consecrated ritual potli kits prepared with traditional sacred items and simple placement guidance.",
    category: "Potali",
  },
  bracelets: {
    title: "Bracelets",
    subtitle:
      "Everyday crystal and sacred bead bracelets designed to sit comfortably with your daily routine.",
    category: "Bracelets",
  },
};

function resolveCollection(handle: string): CollectionMeta {
  const key = handle.toLowerCase();
  if (COLLECTION_MAP[key]) return COLLECTION_MAP[key];

  const readable = handle
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

  return {
    title: readable,
    subtitle:
      "Explore curated sacred essentials filtered by category, price, and availability.",
  };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ handle: string }>;
}): Promise<Metadata> {
  const { handle } = await params;
  const meta = resolveCollection(handle);
  return {
    title: `${meta.title} — Devama The Divine`,
    description: meta.subtitle,
  };
}

export function generateStaticParams() {
  return [
    { handle: "rudraksha" },
    { handle: "karungali-ebony" },
    { handle: "energised-potali" },
    { handle: "bracelets" },
  ];
}

async function CollectionContent({
  handle,
  query,
}: {
  handle: string;
  query: string;
}) {
  const meta = resolveCollection(handle);
  const products = await getProducts();

  return (
    <HollisCatalog
      products={products}
      initialQuery={query}
      title={meta.title}
      subtitle={meta.subtitle}
      breadcrumb={meta.title}
      initialCategory={meta.category}
    />
  );
}

export default async function CollectionPage({
  params,
  searchParams,
}: {
  params: Promise<{ handle: string }>;
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const { handle } = await params;
  const sp = await searchParams;
  const query = [sp.q ?? ""].flat().join(" ").trim();

  return (
    <main className="min-h-screen bg-sand/65">
      <Suspense fallback={<div className="h-[60vh]" />}>
        <CollectionContent handle={handle} query={query} />
      </Suspense>
    </main>
  );
}
