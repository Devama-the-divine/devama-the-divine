"use client";

import { useState } from "react";
import Link from "next/link";
import FooterYear from "./footer-year";

interface Props {
  instagram: string;
  youtube: string;
  pinterest: string;
}

export default function SiteFooter({ instagram, youtube, pinterest }: Props) {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="w-full overflow-hidden bg-coal text-cream">
      {/* ── Top Newsletter Band (right-aligned half matching reference) ── */}
      <div className="border-b border-white/10">
        <div className="mx-auto grid max-w-[1600px] grid-cols-1 px-5 py-10 sm:px-8 sm:py-12 lg:grid-cols-2 lg:px-10">
          <div className="hidden lg:block" />
          <div>
            <h2 className="max-w-md font-sans text-lg font-normal leading-snug tracking-tight text-cream sm:text-xl">
              Subscribe for exclusive pieces, new arrivals and to be first on sacred drops
            </h2>

            {subscribed ? (
              <div className="mt-5 rounded-md border border-gold/40 bg-gold/10 px-4 py-3 text-xs font-medium text-gold">
                Thank you for subscribing — you&rsquo;ll be the first to know about new consecrated releases.
              </div>
            ) : (
              <form
                onSubmit={handleSubscribe}
                className="mt-5 flex flex-col gap-2 sm:flex-row sm:gap-0"
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                  aria-label="Email address"
                  className="h-12 flex-1 rounded-md bg-white/12 px-4 text-sm text-cream outline-none placeholder:text-cream/45 focus:bg-white/16 focus:ring-1 focus:ring-gold/60 sm:rounded-r-none"
                />
                <button
                  type="submit"
                  className="h-12 shrink-0 rounded-md bg-gold px-8 text-xs font-semibold tracking-wide text-maroon-dark transition-colors hover:bg-cream sm:rounded-l-none sm:px-10"
                >
                  Subscribe
                </button>
              </form>
            )}

            <p className="mt-3 text-[11px] font-light text-cream/45">
              By signing up you agree to our{" "}
              <Link
                href="/pages/shopping-information"
                className="underline underline-offset-2 hover:text-cream"
              >
                terms &amp; conditions
              </Link>
              . You can unsubscribe at anytime you wish.
            </p>
          </div>
        </div>
      </div>

      {/* ── Middle Row: Brand Info left + 4 Link Columns right ── */}
      <div className="mx-auto grid max-w-[1600px] grid-cols-1 gap-10 px-5 pt-10 pb-6 sm:px-8 sm:pt-12 lg:grid-cols-2 lg:px-10">
        {/* Left brand metadata */}
        <div className="space-y-1 text-xs text-cream/75">
          <p className="font-semibold text-cream">Devama The Divine</p>
          <p>India</p>
          <p className="text-cream/55">
            Lab-certified &amp; energised · <FooterYear />
          </p>
        </div>

        {/* Right 4 columns */}
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 sm:gap-6">
          <div>
            <h3 className="text-[10px] font-semibold uppercase tracking-[0.12em] text-cream/45">
              Company
            </h3>
            <ul className="mt-3.5 space-y-2 text-xs text-cream/85">
              <li>
                <Link href="/pages/about-us" className="transition-colors hover:text-gold">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/faq" className="transition-colors hover:text-gold">
                  Help-Center
                </Link>
              </li>
              <li>
                <Link href="/pages/contact-us" className="transition-colors hover:text-gold">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[10px] font-semibold uppercase tracking-[0.12em] text-cream/45">
              Legal
            </h3>
            <ul className="mt-3.5 space-y-2 text-xs text-cream/85">
              <li>
                <Link href="/pages/shopping-information" className="transition-colors hover:text-gold">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/pages/shopping-information" className="transition-colors hover:text-gold">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/track-your-order" className="transition-colors hover:text-gold">
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link href="/pages/shopping-information" className="transition-colors hover:text-gold">
                  Shipping Info
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[10px] font-semibold uppercase tracking-[0.12em] text-cream/45">
              Social
            </h3>
            <ul className="mt-3.5 space-y-2 text-xs text-cream/85">
              <li>
                <a
                  href={instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="transition-colors hover:text-gold"
                >
                  Instagram
                </a>
              </li>
              <li>
                <a
                  href={youtube}
                  target="_blank"
                  rel="noreferrer"
                  className="transition-colors hover:text-gold"
                >
                  YouTube
                </a>
              </li>
              <li>
                <a
                  href={pinterest}
                  target="_blank"
                  rel="noreferrer"
                  className="transition-colors hover:text-gold"
                >
                  Pinterest
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[10px] font-semibold uppercase tracking-[0.12em] text-cream/45">
              Categories
            </h3>
            <ul className="mt-3.5 space-y-2 text-xs text-cream/85">
              <li>
                <Link href="/collections/rudraksha" className="transition-colors hover:text-gold">
                  Rudraksha
                </Link>
              </li>
              <li>
                <Link href="/collections/karungali-ebony" className="transition-colors hover:text-gold">
                  Karungali
                </Link>
              </li>
              <li>
                <Link href="/collections/energised-potali" className="transition-colors hover:text-gold">
                  Energised Potali
                </Link>
              </li>
              <li>
                <Link href="/collections/bracelets" className="transition-colors hover:text-gold">
                  Bracelets
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* ── Bottom Monumental Edge-to-Edge Wordmark ── */}
      <div className="mx-auto mt-10 flex max-w-[1600px] items-baseline justify-between px-4 pb-0 sm:mt-16 sm:px-6 lg:px-8">
        <div
          aria-hidden="true"
          className="flex w-full select-none items-center justify-between gap-4 overflow-hidden leading-[0.8]"
        >
          <span className="hidden shrink-0 font-serif text-[clamp(3.5rem,11vw,12rem)] font-bold text-white/95 sm:inline">
            ॐ
          </span>
          <span className="w-full truncate font-sans text-[clamp(2.8rem,12.2vw,13.5rem)] font-medium lowercase tracking-[-0.045em] text-white sm:text-right">
            devama
          </span>
        </div>
      </div>
    </footer>
  );
}
