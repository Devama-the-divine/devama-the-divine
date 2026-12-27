import Image from "next/image";
import Link from "next/link";
import type { CollectionCard } from "@/lib/types";

const TICKER_PHRASES = [
  "SACRED BEADS FOR EVERY PRACTICE",
  "LAB-CERTIFIED & ENERGISED",
  "ROOTED IN HIMALAYAN TRADITION",
  "THOUGHTFULLY CURATED BY DEVAMA",
];

export default function InTheWild({
  collections,
}: {
  collections: CollectionCard[];
}) {
  const tiles = collections.slice(0, 4);

  return (
    <section className="w-full bg-sand text-ink pt-10 pb-6 sm:pt-12 sm:pb-8">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
        <h2 className="mb-4 text-xs font-medium tracking-tight text-ink sm:text-[13px]">
          Devama in Daily Practice
        </h2>

        {/* 4-column rounded editorial gallery */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          {tiles.map((item) => (
            <Link
              key={item.title}
              href="/videos/watch"
              className="group relative aspect-[4/4.2] overflow-hidden rounded-xl bg-coal"
            >
              <Image
                src={item.image}
                alt={item.alt}
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-80 transition-opacity group-hover:opacity-100" />
              <span className="absolute bottom-3.5 left-3.5 rounded-full bg-black/50 px-3 py-1 text-[10px] font-medium text-cream backdrop-blur-md">
                {item.title.replace(" (Ebony wood)", "")}
              </span>
            </Link>
          ))}
        </div>

        {/* Thin dark rounded ticker strip matching the reference */}
        <div className="relative mt-8 overflow-hidden rounded-lg bg-coal py-3 text-cream sm:mt-10 sm:py-3.5">
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-coal to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-coal to-transparent" />
          <div className="animate-marquee items-center gap-8 sm:gap-12">
            {[...TICKER_PHRASES, ...TICKER_PHRASES, ...TICKER_PHRASES].map(
              (phrase, idx) => (
                <span
                  key={`${phrase}-${idx}`}
                  className="flex items-center gap-8 whitespace-nowrap font-mono text-[10px] tracking-[0.18em] text-cream/85 sm:gap-12 sm:text-[11px]"
                >
                  <span>{phrase}</span>
                  <span aria-hidden="true" className="text-gold">
                    •
                  </span>
                </span>
              )
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
