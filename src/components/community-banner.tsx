import Image from "next/image";
import Link from "next/link";

export default function CommunityBanner({ image }: { image: string }) {
  return (
    <section className="relative min-h-[540px] w-full overflow-hidden bg-coal text-white sm:min-h-[640px] lg:min-h-[720px]">
      {/* Full-bleed background photography */}
      <Image
        src={image}
        alt="Devama sacred community"
        fill
        sizes="100vw"
        className="object-cover object-center"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/75 via-black/35 to-black/60" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-coal via-coal/30 to-black/30" />
      {/* Deep bottom dissolve into Selected Collections */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-b from-transparent via-coal/75 to-coal sm:h-72" />

      {/* Content */}
      <div className="relative z-10 mx-auto flex min-h-[540px] max-w-[1600px] flex-col justify-between p-6 pb-20 sm:min-h-[640px] sm:p-10 sm:pb-28 lg:min-h-[720px] lg:p-12 lg:pb-32">
        {/* Top Row: Headline left + Floating mini product card right */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-xl">
            <span className="inline-flex items-center rounded-full bg-gold px-3 py-1 text-[11px] font-semibold tracking-wide text-maroon-dark">
              Community
            </span>
            <h2 className="mt-4 font-sans text-4xl font-normal leading-[1.03] tracking-[-0.03em] text-white sm:text-6xl lg:text-[64px]">
              Be a part of the sacred journey
            </h2>
            <p className="mt-4 text-sm font-light text-white/85 sm:text-base">
              Come and join a <strong className="font-semibold text-white">growing community</strong> of mindful devotees
            </p>
          </div>

          {/* Floating mini product chip (top-right matching reference) */}
          <Link
            href="/products/5-mukhi-rudraksha"
            className="hidden items-center gap-3 self-end rounded-xl border border-white/20 bg-black/35 p-2.5 pr-4 backdrop-blur-md transition-colors hover:bg-black/55 lg:flex"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-cream-card text-lg font-semibold text-maroon">
              ॐ
            </div>
            <div>
              <p className="text-[12px] font-semibold text-white">
                5 Mukhi Rudraksha
              </p>
              <p className="text-[10px] text-white/75 underline underline-offset-2">
                By Devama
              </p>
              <p className="text-[10px] font-medium text-white/90">₹499</p>
            </div>
          </Link>
        </div>

        {/* Bottom-Right Copy + Frosted Learn more button */}
        <div className="max-w-xs self-end text-left lg:mr-6">
          <p className="text-xs font-light leading-relaxed text-white/85 sm:text-[13px]">
            Explore authentic care guides, real devotee reviews, and stories behind every Rudraksha, Karungali, and consecrated potali we share.
          </p>
          <Link
            href="/reviews"
            className="mt-4 inline-flex h-10 items-center justify-center rounded-lg border border-white/25 bg-white/20 px-6 text-xs font-medium text-white backdrop-blur-md transition-all hover:bg-white hover:text-coal"
          >
            Learn more
          </Link>
        </div>
      </div>
    </section>
  );
}
