import Image from "next/image";
import Link from "next/link";
import ContactForm from "@/components/contact/contact-form";

export const metadata = { title: "Contact Us — Devama The Divine" };

export default function ContactUsPage() {
  return (
    <main className="min-h-screen bg-cream">
      <div className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6 sm:pt-12 lg:px-8">
        {/* Top Badge */}
        <span className="inline-block rounded-full bg-sand px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink/80">
          Support
        </span>

        {/* Split Heading Row */}
        <header className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <h1 className="font-sans text-4xl font-semibold tracking-[-0.04em] text-ink sm:text-6xl">
            Contact Us
          </h1>
          <p className="max-w-xs text-xs leading-relaxed text-clay sm:text-right sm:text-[13px]">
            Ask about an order, authenticity certificate, or ritual guidance and
            we&rsquo;ll reply within 24 hours.
          </p>
        </header>

        {/* Main 2-Column Row: Form + Vertical Visual Card */}
        <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-[1.65fr_1fr] lg:items-stretch">
          <ContactForm />

          <div className="relative min-h-[320px] overflow-hidden rounded-3xl bg-[#2a1d1a] shadow-[0_12px_34px_-18px_rgba(22,18,16,0.28)]">
            <Image
              src="/craft-ganesha-yantra.jpg"
              alt="Devama The Divine sacred craft"
              fill
              sizes="(max-width: 1024px) 100vw, 38vw"
              className="object-cover object-center"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-coal/45 via-transparent to-coal/15" />
            <span className="absolute right-4 top-4 rounded-full border border-white/40 bg-white/15 px-3.5 py-1 text-[11px] font-medium text-white backdrop-blur-md">
              Sacred Guidance
            </span>
          </div>
        </div>

        {/* 3-Column Icon Contact Info Strip */}
        <section className="mt-16 grid grid-cols-1 gap-10 border-t border-line/70 pt-14 text-center sm:grid-cols-3">
          <div className="flex flex-col items-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-sand text-ink">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.9.33 1.77.63 2.61a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.84.3 1.71.51 2.61.63A2 2 0 0 1 22 16.92z" />
              </svg>
            </span>
            <h2 className="mt-4 text-sm font-semibold text-ink">
              Call &amp; WhatsApp
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-clay">
              Reach us via the official channels
              <br />
              listed on devamathedivine.com
            </p>
          </div>

          <div className="flex flex-col items-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-sand text-ink">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
            </span>
            <h2 className="mt-4 text-sm font-semibold text-ink">
              Working Hours
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-clay">
              Mon – Sat: 10:00 AM – 7:00 PM
              <br />
              Sunday: Closed
            </p>
          </div>

          <div className="flex flex-col items-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-sand text-ink">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="M3 7l9 6 9-6" />
              </svg>
            </span>
            <h2 className="mt-4 text-sm font-semibold text-ink">Write to Us</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-clay">
              <a
                href="mailto:devamathedivine@gmail.com"
                className="font-medium text-ink hover:text-maroon hover:underline"
              >
                devamathedivine@gmail.com
              </a>
              <br />
              Replies within 24 hours
            </p>
          </div>
        </section>

        {/* Bottom Discovery Banner Card */}
        <section className="mt-16 grid grid-cols-1 items-center gap-6 overflow-hidden rounded-3xl border border-line/80 bg-white p-6 shadow-[0_8px_28px_-18px_rgba(22,18,16,0.12)] sm:p-10 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <span className="inline-block rounded-full bg-sand px-3 py-1 text-[10px] font-semibold text-ink/80">
              Explore
            </span>
            <h2 className="mt-4 font-sans text-3xl font-semibold leading-[1.1] tracking-[-0.03em] text-ink sm:text-4xl">
              Discover your next sacred essential
            </h2>
            <p className="mt-3 max-w-sm text-xs leading-relaxed text-clay sm:text-sm">
              Browse certified Rudraksha, Karungali malas, bracelets, and
              energised potalis crafted for everyday practice.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link
                href="/collections/all"
                className="rounded-full bg-coal px-6 py-2.5 text-xs font-semibold text-cream transition-colors hover:bg-maroon"
              >
                Shop catalog
              </Link>
              <Link
                href="/track-your-order"
                className="rounded-full border border-line px-5 py-2.5 text-xs font-semibold text-ink transition-colors hover:border-maroon hover:text-maroon"
              >
                Track order
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-[#2a1010]">
              <Image
                src="/contact-ganesha-crimson.jpg"
                alt="Lord Ganesha and Shivling sacred artwork"
                fill
                sizes="(max-width: 1024px) 45vw, 24vw"
                className="object-cover object-center"
              />
            </div>
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-white">
              <Image
                src="/contact-hanuman-ink.jpg"
                alt="Lord Hanuman ink illustration"
                fill
                sizes="(max-width: 1024px) 45vw, 24vw"
                className="object-cover object-center"
              />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
