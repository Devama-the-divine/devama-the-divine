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

function SidebarIcon({
  name,
  className = "h-4 w-4 shrink-0",
}: {
  name:
    | "home"
    | "grid"
    | "video"
    | "star"
    | "spark"
    | "tree"
    | "gift"
    | "ring"
    | "truck"
    | "heart"
    | "bag"
    | "user";
  className?: string;
}) {
  const base = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
    "aria-hidden": true,
  };
  switch (name) {
    case "home":
      return (
        <svg {...base}>
          <path d="M3 10.5L12 3l9 7.5" />
          <path d="M5 9.5V20h14V9.5" />
        </svg>
      );
    case "grid":
      return (
        <svg {...base}>
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );
    case "video":
      return (
        <svg {...base}>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M10 9l5 3-5 3V9z" />
        </svg>
      );
    case "star":
      return (
        <svg {...base}>
          <path d="M12 3l2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1-4.4-4.3 6.1-.9L12 3z" />
        </svg>
      );
    case "spark":
      return (
        <svg {...base}>
          <circle cx="12" cy="12" r="7" />
          <path d="M12 5v14M7.5 8.5c2 2 7 2 9 0M7.5 15.5c2-2 7-2 9 0" />
        </svg>
      );
    case "tree":
      return (
        <svg {...base}>
          <circle cx="12" cy="12" r="8" strokeDasharray="3 3" />
          <circle cx="12" cy="12" r="2.5" />
        </svg>
      );
    case "gift":
      return (
        <svg {...base}>
          <rect x="4" y="10" width="16" height="10" rx="2" />
          <path d="M12 10v10M4 10h16M12 10C9 10 8 7.5 9.5 6.5S12 8.5 12 10zm0 0c3 0 4-2.5 2.5-3.5S12 8.5 12 10z" />
        </svg>
      );
    case "ring":
      return (
        <svg {...base}>
          <circle cx="12" cy="12" r="7.5" />
          <circle cx="12" cy="4.5" r="1.5" />
        </svg>
      );
    case "truck":
      return (
        <svg {...base}>
          <rect x="2" y="7" width="13" height="9" rx="1.5" />
          <path d="M15 10h4l3 3v3h-7v-6z" />
          <circle cx="6.5" cy="17.5" r="1.5" />
          <circle cx="18.5" cy="17.5" r="1.5" />
        </svg>
      );
    case "heart":
      return <IconHeart className={className} />;
    case "bag":
      return <IconBag className={className} />;
    case "user":
      return (
        <svg {...base}>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 20c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5" />
        </svg>
      );
  }
}

const sidebarGroups = {
  store: [
    { label: "Home", href: "/", icon: "home" as const },
    { label: "Shop All", href: "/collections/all", icon: "grid" as const },
    { label: "Watch Videos", href: "/videos/watch", icon: "video" as const },
    { label: "Reviews", href: "/reviews", icon: "star" as const },
  ],
  collections: [
    { label: "Rudraksha", href: "/collections/rudraksha", icon: "spark" as const },
    { label: "Karungali", href: "/collections/karungali-ebony", icon: "tree" as const },
    { label: "Energised Potali", href: "/collections/energised-potali", icon: "gift" as const },
    { label: "Bracelets", href: "/collections/bracelets", icon: "ring" as const },
  ],
  services: [
    { label: "Track Order", href: "/track-your-order", icon: "truck" as const },
    { label: "Wishlist", href: "/wishlist", icon: "heart" as const },
    { label: "Cart", href: "/cart", icon: "bag" as const },
  ],
};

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

            {/* Mobile: Cart icon instead of wishlist */}
            <Link
              href="/cart"
              aria-label={`Cart${cartCount > 0 ? ` (${cartCount})` : ""}`}
              className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all md:hidden ${pillBase}`}
            >
              <IconBag className="h-4 w-4" />
              {cartCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-maroon px-1 text-[9px] font-semibold text-cream">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Desktop: Wishlist icon */}
            <Link
              href={isLoggedIn ? "/wishlist" : "/cart"}
              aria-label={isLoggedIn ? "Wishlist" : "Cart"}
              className={`relative hidden h-10 w-10 shrink-0 items-center justify-center rounded-full transition-all md:flex ${pillBase}`}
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

      {/* ── Clean Floating Sidebar Drawer ── */}
      {drawerOpen && (
        <div className="fixed inset-0 z-[80] flex p-3 sm:p-4">
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-sm transition-opacity"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-full max-w-[290px] flex-col overflow-hidden rounded-3xl border border-line/80 bg-cream-card shadow-[0_24px_60px_-20px_rgba(22,18,16,0.4)]">
            {/* Top brand + close */}
            <div className="flex items-center justify-between px-4 pt-4 pb-3">
              <Link
                href="/"
                onClick={() => setDrawerOpen(false)}
                className="flex items-center gap-2"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-coal p-1.5">
                  <Image
                    src={logo}
                    alt="Devama"
                    width={22}
                    height={22}
                    className="h-full w-auto object-contain brightness-0 invert"
                  />
                </span>
                <span className="font-sans text-sm font-semibold tracking-tight text-ink">
                  Devama
                </span>
              </Link>
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setDrawerOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full text-clay transition-colors hover:bg-sand hover:text-ink"
              >
                <IconClose className="h-4 w-4" />
              </button>
            </div>

            {/* Compact Search Input Pill */}
            <form
              action="/collections/all"
              onSubmit={() => setDrawerOpen(false)}
              className="px-3.5 pb-3"
            >
              <div className="flex items-center gap-2 rounded-xl border border-line/70 bg-sand/75 px-3 py-2 focus-within:border-gold-deep focus-within:bg-white">
                <IconSearch className="h-4 w-4 shrink-0 text-clay" />
                <input
                  type="search"
                  name="q"
                  placeholder="Search..."
                  className="min-w-0 flex-1 bg-transparent text-xs text-ink outline-none placeholder:text-clay/70"
                />
                <span className="rounded-md bg-line/70 px-1.5 py-0.5 text-[10px] font-medium text-clay">
                  /
                </span>
              </div>
            </form>

            {/* Grouped Navigation */}
            <div className="flex-1 overflow-y-auto px-3 pb-4">
              {/* Group 1: Store */}
              <p className="px-2.5 pb-1 pt-2 text-[11px] font-medium text-clay/80">
                Store
              </p>
              <nav className="space-y-0.5">
                {sidebarGroups.store.map((item) => {
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setDrawerOpen(false)}
                      className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] transition-colors ${
                        active
                          ? "bg-sand font-semibold text-ink"
                          : "font-medium text-ink/75 hover:bg-sand/60 hover:text-ink"
                      }`}
                    >
                      <SidebarIcon
                        name={item.icon}
                        className={`h-4 w-4 shrink-0 ${
                          active ? "text-ink" : "text-clay"
                        }`}
                      />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>

              {/* Group 2: Collections */}
              <p className="px-2.5 pb-1 pt-4 text-[11px] font-medium text-clay/80">
                Collections
              </p>
              <Link
                href="/collections/all"
                onClick={() => setDrawerOpen(false)}
                className="mb-1.5 flex items-center justify-between rounded-xl border border-line/80 bg-white px-2.5 py-2 text-[13px] font-medium text-ink shadow-2xs transition-colors hover:border-maroon/30"
              >
                <span className="flex items-center gap-2">
                  <SidebarIcon name="grid" className="h-3.5 w-3.5 text-clay" />
                  <span>All collections</span>
                </span>
                <span className="text-[10px] text-clay">⇅</span>
              </Link>
              <nav className="space-y-0.5">
                {sidebarGroups.collections.map((item) => {
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setDrawerOpen(false)}
                      className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] transition-colors ${
                        active
                          ? "bg-sand font-semibold text-ink"
                          : "font-medium text-ink/75 hover:bg-sand/60 hover:text-ink"
                      }`}
                    >
                      <SidebarIcon
                        name={item.icon}
                        className={`h-4 w-4 shrink-0 ${
                          active ? "text-ink" : "text-clay"
                        }`}
                      />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>

              {/* Group 3: Orders & Account */}
              <p className="px-2.5 pb-1 pt-4 text-[11px] font-medium text-clay/80">
                Account &amp; Orders
              </p>
              <nav className="space-y-0.5">
                {sidebarGroups.services.map((item) => {
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setDrawerOpen(false)}
                      className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] transition-colors ${
                        active
                          ? "bg-sand font-semibold text-ink"
                          : "font-medium text-ink/75 hover:bg-sand/60 hover:text-ink"
                      }`}
                    >
                      <SidebarIcon
                        name={item.icon}
                        className={`h-4 w-4 shrink-0 ${
                          active ? "text-ink" : "text-clay"
                        }`}
                      />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            {/* Bottom Account / Promo Card */}
            <div className="border-t border-line/70 p-3">
              {isLoggedIn && user ? (
                <div className="flex items-center justify-between gap-2 rounded-2xl border border-line/70 bg-white px-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-ink">
                      {user.name}
                    </p>
                    <p className="truncate text-[10px] text-clay">
                      {user.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setDrawerOpen(false);
                    }}
                    className="shrink-0 rounded-full border border-line px-2.5 py-1 text-[10px] font-semibold text-maroon hover:bg-maroon hover:text-cream"
                  >
                    Sign out
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    openLogin();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-2xl border border-line/80 bg-white px-3.5 py-3 text-left transition-colors hover:border-maroon/40"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gold/20 text-maroon">
                    <SidebarIcon name="user" className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-ink">
                      Sign in to Devama
                    </p>
                    <p className="text-[10px] text-clay">
                      Track orders &amp; saved items
                    </p>
                  </div>
                </button>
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
