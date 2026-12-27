"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState, useEffect } from "react";
import AuthModal from "./auth-modal";
import {
  IconArrowRight,
  IconBag,
  IconClose,
  IconHeart,
  IconSearch,
} from "./icons";
import { useWishlist } from "./wishlist-provider";
import { useCart } from "./cart-provider";
import { useAuth } from "./auth-provider";

const logo =
  "https://devamathedivine.com/cdn/shop/files/main_logo.png?height=100&v=1768676583";

const drawerLinks = [
  { label: "Shop All", href: "/collections/all", sub: "Full curated collection" },
  { label: "Rudraksha", href: "/collections/rudraksha", sub: "Certified Himalayan beads" },
  { label: "Karungali", href: "/collections/karungali-ebony", sub: "Natural ebony wood malas" },
  { label: "Energised Potali", href: "/collections/energised-potali", sub: "Consecrated ritual kits" },
  { label: "Bracelets", href: "/collections/bracelets", sub: "Everyday crystal pieces" },
  { label: "Watch Videos", href: "/videos/watch", sub: "Guides & authenticity tests" },
  { label: "Reviews", href: "/reviews", sub: "Stories from devotees" },
  { label: "Track Order", href: "/track-your-order", sub: "Live shipment updates" },
];

/** 4-dot grid icon matching the minimal editorial header */
function IconGridDots({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <circle cx="5" cy="5" r="1.6" />
      <circle cx="11" cy="5" r="1.6" />
      <circle cx="5" cy="11" r="1.6" />
      <circle cx="11" cy="11" r="1.6" />
    </svg>
  );
}

/** Dropdown menu for logged-in users */
function AccountDropdown({
  user,
  onLogout,
  onClose,
}: {
  user: { name: string; email: string };
  onLogout: () => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [onClose]);

  return (
    <div
      ref={ref}
      className="absolute right-0 top-full z-50 mt-2.5 w-60 overflow-hidden rounded-2xl border border-white/20 bg-cream-card/95 text-ink shadow-[0_24px_60px_-20px_rgba(0,0,0,0.45)] backdrop-blur-xl"
    >
      <div className="border-b border-line px-4 py-3.5">
        <p className="truncate text-xs font-semibold text-ink">{user.name}</p>
        <p className="mt-0.5 truncate text-[11px] text-clay">{user.email}</p>
      </div>

      <ul className="py-1.5 text-sm">
        {[
          { label: "My Account", href: "/account" },
          { label: "My Orders", href: "/account/orders" },
          { label: "Wishlist", href: "/wishlist" },
          { label: "Cart", href: "/cart" },
          { label: "Track Your Order", href: "/track-your-order" },
        ].map(({ label, href }) => (
          <li key={label}>
            <Link
              href={href}
              onClick={onClose}
              className="block px-4 py-2 text-[13px] text-ink transition-colors hover:bg-sand hover:text-maroon"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>

      <div className="border-t border-line px-3 py-2.5">
        <button
          type="button"
          onClick={() => {
            onLogout();
            onClose();
          }}
          className="w-full rounded-xl px-3 py-2 text-left text-[13px] font-medium text-maroon-deep transition-colors hover:bg-maroon hover:text-cream"
        >
          Sign out
        </button>
      </div>
    </div>
  );
}

export default function SiteHeader() {
  const pathname = usePathname();
  const isHome = pathname === "/";

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const { count: wishlistCount } = useWishlist();
  const cart = useCart();
  const { ready, isLoggedIn, ssoEnabled, user, logout } = useAuth();
  const cartCount = cart.ready ? cart.count : 0;

  const openLogin = () => {
    if (ssoEnabled) {
      window.location.href = "/api/auth/login";
      return;
    }
    setAuthModalOpen(true);
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock body scroll when drawer or search overlay is open
  useEffect(() => {
    if (drawerOpen || searchOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen, searchOpen]);

  const overHero = isHome && !scrolled;

  // Frosted glass pill classes — light translucent over dark hero, cream-tinted on light pages
  const pillBase = overHero
    ? "border border-white/25 bg-white/75 text-coal backdrop-blur-xl shadow-[0_6px_24px_-8px_rgba(0,0,0,0.35)] hover:bg-white/95"
    : "border border-line/80 bg-cream-card/90 text-ink backdrop-blur-xl shadow-[0_4px_18px_-8px_rgba(54,34,23,0.18)] hover:border-maroon/40 hover:bg-white";

  return (
    <>
      <header
        className={`${
          isHome
            ? "fixed left-0 right-0 z-50 transition-all duration-300"
            : "sticky top-0 z-50 border-b border-line/70 bg-cream/85 backdrop-blur-xl"
        } ${isHome ? (scrolled ? "top-0 bg-cream/85 backdrop-blur-xl border-b border-line/70 shadow-sm" : "top-8") : ""}`}
      >
        <div className="mx-auto grid h-16 max-w-[1600px] grid-cols-3 items-center px-4 sm:px-6 lg:h-[72px] lg:px-8">
          {/* ── Left Cluster: Grid button + Shop pill ── */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setDrawerOpen(true)}
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all sm:h-10 sm:w-10 ${pillBase}`}
            >
              <IconGridDots className="h-4 w-4" />
            </button>
            <Link
              href="/collections/all"
              className={`hidden h-9 items-center rounded-full px-4 text-[13px] font-medium transition-all sm:inline-flex sm:h-10 sm:px-5 ${pillBase}`}
            >
              Shop
            </Link>
          </div>

          {/* ── Center Brand Wordmark ── */}
          <div className="flex justify-center">
            <Link
              href="/"
              aria-label="Devama The Divine — home"
              className={`group flex items-center gap-2 transition-colors ${
                overHero ? "text-coal sm:text-white drop-shadow-[0_1px_12px_rgba(0,0,0,0.45)]" : "text-maroon-deep"
              }`}
            >
              <Image
                src={logo}
                alt="Devama The Divine"
                width={32}
                height={32}
                priority
                className="h-7 w-auto transition-transform duration-300 group-hover:scale-105 sm:h-8"
              />
              <span className="hidden font-serif text-xl font-semibold tracking-wide sm:inline sm:text-2xl">
                devamathedivine
              </span>
            </Link>
          </div>

          {/* ── Right Cluster: Search circle + Account pill + Heart/Bag circle ── */}
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              aria-label="Search"
              onClick={() => setSearchOpen(true)}
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all sm:h-10 sm:w-10 ${pillBase}`}
            >
              <IconSearch className="h-4 w-4" />
            </button>

            {ready ? (
              isLoggedIn && user ? (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setDropdownOpen((v) => !v)}
                    className={`flex h-9 items-center gap-2 rounded-full pl-1.5 pr-3.5 text-[13px] font-medium transition-all sm:h-10 sm:pr-4 ${pillBase}`}
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-maroon text-[10px] font-semibold text-cream sm:h-7 sm:w-7">
                      {user.name.charAt(0).toUpperCase()}
                    </span>
                    <span className="hidden max-w-[76px] truncate sm:inline">
                      {user.name.split(" ")[0]}
                    </span>
                  </button>
                  {dropdownOpen && (
                    <AccountDropdown
                      user={user}
                      onLogout={logout}
                      onClose={() => setDropdownOpen(false)}
                    />
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={openLogin}
                  className={`inline-flex h-9 items-center rounded-full px-4 text-[13px] font-medium transition-all sm:h-10 sm:px-5 ${pillBase}`}
                >
                  Account
                </button>
              )
            ) : (
              <span
                className={`inline-flex h-9 items-center rounded-full px-4 text-[13px] font-medium opacity-80 sm:h-10 sm:px-5 ${pillBase}`}
              >
                Account
              </span>
            )}

            <Link
              href={isLoggedIn ? "/wishlist" : "/cart"}
              aria-label={isLoggedIn ? "Wishlist" : "Cart"}
              className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all sm:h-10 sm:w-10 ${pillBase}`}
            >
              {isLoggedIn ? (
                <>
                  <IconHeart
                    className={`h-4 w-4 ${wishlistCount > 0 ? "text-terracotta" : ""}`}
                  />
                  {wishlistCount > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-terracotta px-1 text-[9px] font-semibold text-cream">
                      {wishlistCount}
                    </span>
                  )}
                </>
              ) : (
                <>
                  <IconHeart className="h-4 w-4" />
                  {cartCount > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-maroon px-1 text-[9px] font-semibold text-cream">
                      {cartCount}
                    </span>
                  )}
                </>
              )}
            </Link>

            {isLoggedIn && cartCount > 0 && (
              <Link
                href="/cart"
                aria-label={`Cart (${cartCount})`}
                className={`relative hidden h-10 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium transition-all md:inline-flex ${pillBase}`}
              >
                <IconBag className="h-4 w-4" />
                <span>{cartCount}</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* ── Slide-out Editorial Navigation Drawer ── */}
      {drawerOpen && (
        <div className="fixed inset-0 z-[80] flex">
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-sm transition-opacity"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-full max-w-sm flex-col justify-between bg-cream-card p-6 shadow-2xl sm:p-8">
            <div>
              <div className="flex items-center justify-between border-b border-line pb-5">
                <Link
                  href="/"
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-2.5"
                >
                  <Image src={logo} alt="Devama" width={30} height={30} className="h-7 w-auto" />
                  <span className="font-serif text-xl font-semibold text-maroon-deep">
                    devamathedivine
                  </span>
                </Link>
                <button
                  type="button"
                  aria-label="Close menu"
                  onClick={() => setDrawerOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-ink transition-colors hover:border-maroon hover:text-maroon"
                >
                  <IconClose className="h-4 w-4" />
                </button>
              </div>

              <nav className="mt-6 space-y-1">
                {drawerLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setDrawerOpen(false)}
                    className="group flex items-center justify-between rounded-xl px-3 py-3 transition-colors hover:bg-sand/70"
                  >
                    <div>
                      <p className="font-serif text-xl font-medium text-ink transition-colors group-hover:text-maroon">
                        {item.label}
                      </p>
                      <p className="text-[11px] text-clay">{item.sub}</p>
                    </div>
                    <IconArrowRight className="h-4 w-4 text-clay/60 transition-transform group-hover:translate-x-1 group-hover:text-maroon" />
                  </Link>
                ))}
              </nav>
            </div>

            <div className="border-t border-line pt-5">
              {isLoggedIn && user ? (
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-ink">{user.name}</p>
                    <p className="text-xs text-clay">{user.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setDrawerOpen(false);
                    }}
                    className="rounded-full border border-line px-4 py-1.5 text-xs font-medium text-maroon-deep hover:bg-maroon hover:text-cream"
                  >
                    Sign out
                  </button>
                </div>
              ) : (
                <div className="flex gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      openLogin();
                    }}
                    className="btn-sheen flex-1 rounded-full bg-maroon py-3 text-xs font-semibold tracking-wide text-cream hover:bg-maroon-deep"
                  >
                    Log in / Sign up
                  </button>
                  <Link
                    href="/pages/contact-us"
                    onClick={() => setDrawerOpen(false)}
                    className="flex-1 rounded-full border border-line py-3 text-center text-xs font-medium text-ink hover:border-maroon hover:text-maroon"
                  >
                    Contact
                  </Link>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* ── Sleek Floating Search Overlay ── */}
      {searchOpen && (
        <div className="fixed inset-0 z-[80] flex items-start justify-center px-4 pt-20 sm:pt-28">
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-md"
            onClick={() => setSearchOpen(false)}
          />
          <div className="relative z-10 w-full max-w-2xl rounded-3xl border border-white/25 bg-cream-card/95 p-5 shadow-2xl backdrop-blur-xl sm:p-6">
            <form action="/search" onSubmit={() => setSearchOpen(false)}>
              <div className="flex items-center gap-3 rounded-full border border-line bg-white px-5 py-3 shadow-xs focus-within:border-gold-deep">
                <IconSearch className="h-5 w-5 shrink-0 text-clay" />
                <input
                  type="search"
                  name="q"
                  autoFocus
                  placeholder="Search Rudraksha, Karungali, Energised Potali, Bracelets…"
                  className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-clay/65 sm:text-base"
                />
                <button
                  type="button"
                  aria-label="Close search"
                  onClick={() => setSearchOpen(false)}
                  className="rounded-full p-1 text-clay hover:text-maroon"
                >
                  <IconClose className="h-4 w-4" />
                </button>
              </div>
            </form>
            <div className="mt-4 flex flex-wrap items-center gap-2 px-1">
              <span className="eyebrow text-[10px] text-clay/70">Popular:</span>
              {["5 Mukhi Rudraksha", "Karungali Mala", "Kuber Potali", "Amethyst Bracelet"].map(
                (term) => (
                  <Link
                    key={term}
                    href={`/search?q=${encodeURIComponent(term)}`}
                    onClick={() => setSearchOpen(false)}
                    className="rounded-full border border-line bg-white/70 px-3 py-1 text-xs text-ink transition-colors hover:border-maroon hover:text-maroon"
                  >
                    {term}
                  </Link>
                )
              )}
            </div>
          </div>
        </div>
      )}

      {/* 1-Tap Zomato / Luxury E-commerce Auth Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
      />
    </>
  );
}
