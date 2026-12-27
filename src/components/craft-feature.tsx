import Image from "next/image";
import Link from "next/link";
import Reveal from "./reveal";

function CornerFrameIcon({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded border border-dashed border-ink/25 bg-cream-card/60 text-ink">
      {/* Subtle tiny corner nodes matching the architectural technical wireframe style */}
      <span className="absolute -left-[2px] -top-[2px] h-1 w-1 rounded-full bg-ink/40" />
      <span className="absolute -right-[2px] -top-[2px] h-1 w-1 rounded-full bg-ink/40" />
      <span className="absolute -bottom-[2px] -left-[2px] h-1 w-1 rounded-full bg-ink/40" />
      <span className="absolute -bottom-[2px] -right-[2px] h-1 w-1 rounded-full bg-ink/40" />
      {children}
    </div>
  );
}

const FEATURES = [
  {
    title: "Lab-certified purity",
    body: "Every Rudraksha and Karungali bead verified for natural origin",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
        <path d="M12 3l7 3v5.2C19 16.2 15.6 19.6 12 21c-3.6-1.4-7-4.8-7-9.8V6l7-3z" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    ),
  },
  {
    title: "Energised with care",
    body: "Consecrated with traditional Vedic mantras before dispatch",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
        <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z" />
      </svg>
    ),
  },
  {
    title: "Simple daily care",
    body: "Clear handling, storage, and cleansing guidance with every order",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
        <circle cx="12" cy="12" r="8" />
        <path d="M12 8v4l2.5 2.5" />
      </svg>
    ),
  },
];

export default function CraftFeature({ image }: { image?: string }) {
  const src = image || "/craft-ganesha-yantra.jpg";

  return (
    <section className="w-full bg-sand text-ink py-12 sm:py-16 lg:py-20 border-b border-line">
      <div className="mx-auto grid max-w-[1600px] grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
        {/* Left: Tall rounded editorial artwork */}
        <Reveal>
          <div className="relative aspect-[3/4] w-full max-h-[720px] overflow-hidden rounded-xl bg-[#2a1d1a] shadow-[0_20px_50px_-24px_rgba(28,19,16,0.45)]">
            <Image
              src={src}
              alt="Sacred Ganesha Yantra artwork"
              fill
              unoptimized
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-contain object-center transition-transform duration-700 hover:scale-[1.03]"
            />
          </div>
        </Reveal>

        {/* Right: Editorial heading + 3 technical feature rows + CTA */}
        <Reveal delay={120} className="max-w-lg lg:pl-8 xl:pl-14">
          <h2 className="font-sans text-4xl font-normal leading-[1.04] tracking-[-0.03em] text-ink sm:text-5xl lg:text-[56px]">
            Thoughtfully crafted for your sacred practice
          </h2>

          <div className="mt-8 space-y-6 sm:mt-10">
            {FEATURES.map((f) => (
              <div key={f.title} className="flex items-start gap-4">
                <CornerFrameIcon>{f.icon}</CornerFrameIcon>
                <div className="pt-0.5">
                  <p className="text-[13px] font-semibold tracking-tight text-ink">
                    {f.title}
                  </p>
                  <p className="mt-0.5 text-[13px] font-light leading-relaxed text-clay">
                    {f.body}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-9">
            <Link
              href="/pages/about-us"
              className="inline-flex h-11 items-center justify-center rounded-lg border border-line bg-cream-card/90 px-7 text-xs font-semibold text-ink transition-all hover:border-maroon/40 hover:bg-white hover:text-maroon"
            >
              How to Choose Yours
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
