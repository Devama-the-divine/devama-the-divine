import Image from "next/image";
import Link from "next/link";
import type { CollectionCard } from "@/lib/types";

export default function BrowseCategories({
  collections,
}: {
  collections: CollectionCard[];
}) {
  // Build 6 crisp architectural category tiles using real Devama collections + key shortcuts
  const tiles = [
    ...collections.map((c) => ({
      title: c.title.replace(" (Ebony wood)", ""),
      href: c.href,
      image: c.image,
      alt: c.alt,
    })),
    {
      title: "Malas",
      href: "/collections/rudraksha",
      image:
        "https://devamathedivine.com/cdn/shop/files/1_722ae3a9-a9ae-48f7-9fc2-9f8188f1864d.png?width=600",
      alt: "Sacred malas",
    },
    {
      title: "Certified Beads",
      href: "/collections/all",
      image:
        "https://devamathedivine.com/cdn/shop/files/3_1ca42fee-84ed-4fda-891d-9ff2d36fb6c2.png?width=600",
      alt: "Certified Rudraksha beads",
    },
  ].slice(0, 6);

  return (
    <section className="w-full bg-sand text-ink py-10 sm:py-12 border-b border-line">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
        <h2 className="mb-4 text-xs font-medium tracking-tight text-ink sm:text-[13px]">
          Browse by Categories
        </h2>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {tiles.map((tile) => (
            <Link
              key={tile.title}
              href={tile.href}
              className="group relative flex aspect-[4/4.2] flex-col justify-between overflow-hidden rounded-lg border border-line/70 bg-cream-card p-3.5 transition-all hover:border-maroon/40 hover:bg-white sm:p-4"
            >
              {/* Subtle horizontal drafting lines matching the architectural card reference */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-1/3 h-px bg-line/45"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-2/3 h-px bg-line/45"
              />

              <p className="relative z-10 text-xs font-semibold tracking-tight text-ink">
                {tile.title}
              </p>

              <div className="relative z-10 mx-auto mt-auto aspect-[4/3] w-full max-w-[140px] transition-transform duration-300 group-hover:scale-105">
                <Image
                  src={tile.image}
                  alt={tile.alt}
                  fill
                  sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 15vw"
                  className="object-contain object-bottom drop-shadow-[0_8px_16px_rgba(28,19,16,0.18)]"
                />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
