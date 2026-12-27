import { Suspense } from "react";
import HollisCatalog from "@/components/collection/hollis-catalog";
import { getProducts } from "@/lib/shopify";

export const metadata = { title: "Shop All — Devama The Divine" };

async function CatalogContent({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const sp = await searchParams;
  const query = [sp.q ?? ""].flat().join(" ").trim();
  const products = await getProducts();

  return <HollisCatalog products={products} initialQuery={query} />;
}

export default function ShopAllPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  return (
    <main className="min-h-screen bg-sand/65">
      <Suspense fallback={<div className="h-[60vh]" />}>
        <CatalogContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
