import Image from "next/image";
import Link from "next/link";
import type { CollectionCard } from "@/lib/types";

export default function BrowseCategories({
  collections,
}: {
  collections: CollectionCard[];
}) {
  const tiles = [
    ...collections.map((c) => ({
      title: c.title.replace(" (Ebony wood)", ""),
      href: c.href,
      image: c.image,
      alt: c.alt,
    })),
    {
      title: "Malas",
      href: "/collections/karungali-ebony",
      image:
        "https://devamathedivine.com/cdn/shop/files/1_722ae3a9-a9ae-48f7-9fc2-9f8188f1864d.png?width=800",
      alt: "Sacred malas",
    },
    {
      title: "Certified Beads",
      href: "/collections/rudraksha",
      image:
        "https://devamathedivine.com/cdn/shop/files/3_1ca42fee-84ed-4fda-891d-9ff2d36fb6c2.png?width=800",
      alt: "Certified Rudraksha beads",
    },
  ].slice(0, 6);

  return (
    <section className="w-full border-b border-line bg-sand py-10 text-ink sm:py-12">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink/80 sm:text-[13px]">
            Browse by Categories
          </h2>
          <Link
            href="/collections/all"
            className="text-xs font-medium text-maroon hover:underline"
          >
            View all →
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 sm:gap-4">
          {tiles.map((tile) => (
            <Link
              key={tile.title}
              href={tile.href}
              className="group relative aspect-[4/4.6] overflow-hidden rounded-2xl border border-line/70 bg-cream-card shadow-[0_6px_20px_-14px_rgba(22,18,16,0.18)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_28px_-16px_rgba(22,18,16,0.3)]"
            >
              <Image
                src={tile.image}
                alt={tile.alt}
                fill
                sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 16vw"
                className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-coal/80 via-coal/20 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 p-3.5 sm:p-4">
                <p className="truncate font-sans text-xs font-semibold tracking-tight text-cream sm:text-[13px]">
                  {tile.title}
                </p>
                <span
                  aria-hidden="true"
                  className="shrink-0 text-xs text-cream/85 transition-transform duration-300 group-hover:translate-x-0.5"
                >
                  →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
