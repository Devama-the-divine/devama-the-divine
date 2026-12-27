"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { useAuth } from "./auth-provider";

const logo =
  "https://devamathedivine.com/cdn/shop/files/main_logo.png?height=100&v=1768676583";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: "login" | "signup";
}

export default function AuthModal({
  isOpen,
  onClose,
  initialTab = "login",
}: AuthModalProps) {
  const [tab, setTab] = useState<"login" | "signup">(initialTab);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { signIn, signUp, ssoEnabled } = useAuth();

  useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
      setLocalError(null);
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setIsSubmitting(true);

    const res =
      tab === "login"
        ? await signIn(email.trim(), password)
        : await signUp({ name: name.trim(), email: email.trim(), password });

    setIsSubmitting(false);

    if (!res.ok) {
      setLocalError(res.error || "Authentication failed. Please try again.");
      return;
    }

    setPassword("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center p-0 sm:items-center sm:p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative z-10 w-full overflow-hidden rounded-t-3xl border border-line bg-cream-card shadow-2xl sm:max-w-md sm:rounded-3xl">
        {/* Mobile drag handle */}
        <div className="flex justify-center pt-3 pb-1 sm:hidden">
          <div className="h-1 w-10 rounded-full bg-clay/30" />
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-4 top-4 rounded-full p-1.5 text-clay/70 transition-colors hover:bg-sand hover:text-maroon"
        >
          <svg
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.8}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>

        <div className="p-6 sm:p-8">
          {/* Header */}
          <div className="mb-6 flex flex-col items-center text-center">
            <Image
              src={logo}
              alt="Devama The Divine"
              width={40}
              height={40}
              className="mb-2.5 h-10 w-auto"
            />
            <span className="eyebrow text-[10px] tracking-widest text-terracotta">
              Devama Account
            </span>
            <h2 className="mt-1 font-serif text-3xl font-medium text-ink">
              {tab === "login" ? "Welcome back" : "Create your account"}
            </h2>
            <p className="mt-1 text-xs text-clay">
              {tab === "login"
                ? "Sign in to view your orders, wishlist & saved details."
                : "Synced directly with your Devama store profile."}
            </p>
          </div>

          {/* Single Sign-On via Shopify Customer Account API (email OTP + Checkout SSO) */}
          {ssoEnabled && (
            <div className="mb-5">
              <a
                href="/api/auth/login"
                className="btn-sheen flex w-full items-center justify-center gap-2 rounded-xl bg-coal py-3 text-sm font-semibold text-cream shadow-sm transition-all hover:bg-maroon"
              >
                Continue with Shopify (Email OTP) →
              </a>
              <div className="relative my-4 flex items-center">
                <div className="h-px flex-1 bg-line" />
                <span className="px-3 text-[11px] text-clay/70">or use password</span>
                <div className="h-px flex-1 bg-line" />
              </div>
            </div>
          )}

          {/* Segmented Tabs */}
          <div className="mb-5 grid grid-cols-2 rounded-xl bg-sand p-1">
            <button
              type="button"
              onClick={() => {
                setTab("login");
                setLocalError(null);
              }}
              className={`rounded-lg py-2 text-xs font-semibold transition-all ${
                tab === "login"
                  ? "bg-cream-card text-ink shadow-xs"
                  : "text-clay hover:text-ink"
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("signup");
                setLocalError(null);
              }}
              className={`rounded-lg py-2 text-xs font-semibold transition-all ${
                tab === "signup"
                  ? "bg-cream-card text-ink shadow-xs"
                  : "text-clay hover:text-ink"
              }`}
            >
              Create account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {tab === "signup" && (
              <div>
                <label className="mb-1 block text-xs font-medium text-clay">
                  Full name
                </label>
                <input
                  type="text"
                  required
                  placeholder="Your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-line bg-white/90 px-3.5 py-2.5 text-sm text-ink outline-none placeholder:text-clay/50 focus:border-gold-deep focus:ring-1 focus:ring-gold/40"
                />
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-medium text-clay">
                Email address
              </label>
              <input
                type="email"
                required
                autoComplete="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-line bg-white/90 px-3.5 py-2.5 text-sm text-ink outline-none placeholder:text-clay/50 focus:border-gold-deep focus:ring-1 focus:ring-gold/40"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-clay">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={5}
                  autoComplete={
                    tab === "login" ? "current-password" : "new-password"
                  }
                  placeholder={
                    tab === "login" ? "Enter your password" : "Min. 5 characters"
                  }
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-line bg-white/90 px-3.5 py-2.5 pr-12 text-sm text-ink outline-none placeholder:text-clay/50 focus:border-gold-deep focus:ring-1 focus:ring-gold/40"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-medium text-clay hover:text-maroon"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {localError && (
              <p className="rounded-lg border border-terracotta/30 bg-terracotta/10 px-3 py-2 text-xs text-maroon-deep">
                {localError}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-sheen w-full rounded-xl bg-maroon py-3 text-sm font-semibold tracking-wide text-cream shadow-sm transition-all hover:bg-maroon-deep disabled:opacity-60"
            >
              {isSubmitting
                ? tab === "login"
                  ? "Signing in…"
                  : "Creating account…"
                : tab === "login"
                ? "Sign in"
                : "Create account"}
            </button>
          </form>

          <p className="mt-5 text-center text-[11px] leading-relaxed text-clay/75">
            By continuing, you agree to Devama&apos;s{" "}
            <a
              href="/pages/shopping-information"
              className="underline hover:text-maroon"
            >
              Terms of Service
            </a>{" "}
            &amp;{" "}
            <a
              href="/pages/shopping-information"
              className="underline hover:text-maroon"
            >
              Privacy Policy
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
