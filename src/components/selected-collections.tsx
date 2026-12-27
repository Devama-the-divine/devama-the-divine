import Image from "next/image";
import Link from "next/link";
import Reveal from "./reveal";
import type { CollectionCard, Product } from "@/lib/types";

function shortTitle(title: string): string {
  return title.split("–")[0].split("-")[0].trim();
}

function matchProducts(collectionTitle: string, products: Product[]): Product[] {
  const t = collectionTitle.toUpperCase();
  if (t.includes("RUDRAKSHA")) {
    return products.filter((p) => p.category.startsWith("RUDRAKSHA")).slice(0, 5);
  }
  if (t.includes("KARUNGALI")) {
    return products.filter((p) => p.category.startsWith("KARUNGALI")).slice(0, 5);
  }
  if (t.includes("BRACELET")) {
    return products.filter((p) => p.category.startsWith("BRACELETS")).slice(0, 5);
  }
  return products.slice(0, 4);
}

export default function SelectedCollections({
  collections,
  products,
}: {
  collections: CollectionCard[];
  products: Product[];
}) {
  const items = collections.slice(0, 4);

  return (
    <section className="relative z-20 w-full bg-coal text-cream pb-12 sm:pb-16 lg:pb-20">
      {/* Seamless upward gradient veil that overlaps the sticky Community Banner as you scroll */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-44 h-44 bg-gradient-to-b from-transparent via-coal/65 to-coal sm:-top-56 sm:h-56"
      />

      <div className="relative mx-auto max-w-[1600px] px-4 pt-10 sm:px-6 sm:pt-14 lg:px-8">
        <Reveal>
          <h2 className="mb-5 text-xs font-medium tracking-tight text-cream/85 sm:text-[13px]">
            Selected Collections
          </h2>
        </Reveal>

        {/* 4-column numbered dark showcase + hairline product lists */}
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {items.map((col, idx) => {
            const linked = matchProducts(col.title, products);
            return (
              <Reveal key={col.title} delay={idx * 90} className="flex flex-col">
                {/* Dark rounded portrait card with index number */}
                <Link
                  href={col.href}
                  className="group relative aspect-[4/4.3] w-full overflow-hidden rounded-xl bg-espresso"
                >
                  <Image
                    src={col.image}
                    alt={col.alt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/35" />
                  <span className="absolute left-3.5 top-3 font-mono text-xs font-medium text-white/90">
                    {idx + 1}
                  </span>
                </Link>

                {/* Title + count */}
                <div className="mt-4">
                  <Link
                    href={col.href}
                    className="text-[13px] font-semibold text-cream transition-colors hover:text-gold"
                  >
                    {col.title.replace(" (Ebony wood)", "")}
                  </Link>
                  <p className="mt-0.5 text-[11px] text-cream/55">
                    {linked.length} {linked.length === 1 ? "piece" : "pieces"}
                  </p>
                </div>

                {/* Hairline product index list */}
                <ul className="mt-3 divide-y divide-white/15 border-t border-white/15">
                  {linked.map((p) => (
                    <li key={`${col.title}-${p.id}`}>
                      <Link
                        href={`/products/${p.handle}`}
                        className="group flex items-center gap-3 py-2.5 text-[10px] font-medium uppercase tracking-[0.06em] text-cream/75 transition-colors hover:text-gold"
                      >
                        <div className="relative h-6 w-8 shrink-0 overflow-hidden rounded bg-white/10">
                          <Image
                            src={p.image}
                            alt={p.alt}
                            fill
                            sizes="32px"
                            className="object-cover transition-transform group-hover:scale-110"
                          />
                        </div>
                        <span className="truncate">{shortTitle(p.title)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </Reveal>
            );
          })}
        </div>

        {/* Bottom centered dark frosted button */}
        <div className="mt-14 flex justify-center sm:mt-16">
          <Link
            href="/collections/all"
            className="inline-flex h-11 w-full max-w-xl items-center justify-center rounded-lg border border-white/15 bg-white/15 text-xs font-medium text-cream backdrop-blur-md transition-all hover:bg-white hover:text-coal"
          >
            Discover all Collections
          </Link>
        </div>
      </div>
    </section>
  );
}
