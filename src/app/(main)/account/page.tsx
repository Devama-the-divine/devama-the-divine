"use client";

import Link from "next/link";
import { useState } from "react";
import AccountSidebar from "@/components/account/account-sidebar";
import { useAuth } from "@/components/auth-provider";
import AuthModal from "@/components/auth-modal";

export default function AccountPage() {
  const { ready, isLoggedIn, ssoEnabled, user, orders, logout, refresh } = useAuth();
  const [authOpen, setAuthOpen] = useState(false);

  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const startEdit = () => {
    setEditName(user?.name ?? "");
    setEditPhone(user?.phone ?? "");
    setSaveError(null);
    setSaveSuccess(false);
    setEditing(true);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim()) {
      setSaveError("Name cannot be empty.");
      return;
    }

    setSaving(true);
    setSaveError(null);
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editName.trim(),
          phone: editPhone.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSaveError(data?.error ?? "Could not update profile.");
        setSaving(false);
        return;
      }
      await refresh();
      setEditing(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch {
      setSaveError("Network error — please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-[65vh] bg-cream">
      <div className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 sm:pt-10 lg:px-8">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="text-[11px] text-clay sm:text-xs">
          <Link href="/" className="hover:text-maroon">Home</Link>
          <span className="px-1.5">/</span>
          <span className="text-ink/70">My account</span>
        </nav>

        <div className="mt-4">
          <p className="eyebrow text-terracotta">My account</p>
          <h1 className="mt-3 font-serif text-4xl font-medium leading-[1.08] text-ink sm:text-6xl">
            {isLoggedIn && user ? `Welcome, ${user.name.split(" ")[0]}` : "Your Devama space"}
          </h1>
          <p className="mt-3 max-w-lg text-sm font-light text-clay">
            Manage your profile, revisit saved pieces, and view your live Shopify orders.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[250px_1fr] lg:gap-10">
          <AccountSidebar active="profile" />

          <div>
            {!ready ? (
              <div className="rounded-2xl border border-line bg-cream-card p-8 text-sm text-clay">
                Loading your account…
              </div>
            ) : !isLoggedIn || !user ? (
              <section className="flex flex-col items-center rounded-2xl border border-line bg-cream-card px-6 py-16 text-center">
                <h2 className="font-serif text-3xl font-medium text-ink">
                  Sign in to your account
                </h2>
                <p className="mt-2 max-w-sm text-sm font-light text-clay">
                  Access your Shopify profile, order history, and saved wishlist pieces.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setAuthOpen(true)}
                    className="btn-sheen rounded-full bg-maroon px-7 py-3 text-sm font-semibold text-cream hover:bg-maroon-deep"
                  >
                    Sign in / Create account
                  </button>
                </div>
              </section>
            ) : (
              <>
                <section className="rounded-2xl border border-line bg-cream-card p-6 sm:p-8">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h2 className="font-serif text-3xl font-medium text-ink">
                        Profile information
                      </h2>
                      <p className="mt-1 text-xs text-clay">
                        Synced live with your Devama Shopify customer profile.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => (editing ? setEditing(false) : startEdit())}
                        className="rounded-full border border-ink/20 bg-white px-5 py-2 text-xs font-semibold text-ink transition-colors hover:border-maroon hover:text-maroon"
                      >
                        {editing ? "Cancel" : "Edit profile"}
                      </button>
                      <button
                        type="button"
                        onClick={() => void logout()}
                        className="rounded-full border border-line bg-white px-5 py-2 text-xs font-semibold text-maroon-deep transition-colors hover:bg-maroon hover:text-cream"
                      >
                        Sign out
                      </button>
                    </div>
                  </div>

                  {saveSuccess && (
                    <p className="mt-4 rounded-xl bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
                      Profile updated in Shopify.
                    </p>
                  )}

                  {editing ? (
                    <form onSubmit={handleSaveProfile} className="mt-6 space-y-4">
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-clay">
                            Full name
                          </label>
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            placeholder="Your full name"
                            className="w-full rounded-xl border border-line bg-white px-4 py-2.5 text-sm text-ink outline-none focus:border-gold-deep"
                          />
                        </div>
                        <div>
                          <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-clay">
                            Email address (verified)
                          </label>
                          <input
                            type="email"
                            value={user.email}
                            disabled
                            className="w-full cursor-not-allowed rounded-xl border border-line/60 bg-sand/50 px-4 py-2.5 text-sm text-clay"
                          />
                        </div>
                        {!ssoEnabled && (
                          <div>
                            <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-clay">
                              Phone number
                            </label>
                            <input
                              type="tel"
                              value={editPhone}
                              onChange={(e) => setEditPhone(e.target.value)}
                              placeholder="+91 98765 43210"
                              className="w-full rounded-xl border border-line bg-white px-4 py-2.5 text-sm text-ink outline-none focus:border-gold-deep"
                            />
                          </div>
                        )}
                      </div>

                      {ssoEnabled && (
                        <p className="text-[11px] text-clay">
                          Email and phone changes for Shopify SSO accounts are managed directly inside Shopify Account settings.
                        </p>
                      )}

                      {saveError && (
                        <p className="text-xs font-medium text-terracotta">
                          {saveError}
                        </p>
                      )}

                      <div className="flex items-center gap-2.5 pt-1">
                        <button
                          type="submit"
                          disabled={saving}
                          className="rounded-full bg-coal px-6 py-2.5 text-xs font-semibold text-cream transition-colors hover:bg-maroon disabled:opacity-60"
                        >
                          {saving ? "Saving…" : "Save changes"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditing(false)}
                          className="rounded-full border border-line bg-white px-5 py-2.5 text-xs font-medium text-clay hover:text-ink"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <dl className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div className="rounded-xl border border-line/70 bg-white/70 p-4">
                      <dt className="text-[11px] uppercase tracking-wider text-clay">
                        Name
                      </dt>
                      <dd className="mt-1 text-sm font-medium text-ink">
                        {user.name}
                      </dd>
                    </div>
                    <div className="rounded-xl border border-line/70 bg-white/70 p-4">
                      <dt className="text-[11px] uppercase tracking-wider text-clay">
                        Email address
                      </dt>
                      <dd className="mt-1 text-sm font-medium text-ink">
                        {user.email}
                      </dd>
                    </div>
                    <div className="rounded-xl border border-line/70 bg-white/70 p-4">
                      <dt className="text-[11px] uppercase tracking-wider text-clay">
                        Phone number
                      </dt>
                      <dd className="mt-1 text-sm font-medium text-ink">
                        {user.phone || "Not provided"}
                      </dd>
                    </div>
                    <div className="rounded-xl border border-line/70 bg-white/70 p-4">
                      <dt className="text-[11px] uppercase tracking-wider text-clay">
                        Total orders
                      </dt>
                      <dd className="mt-1 text-sm font-medium text-ink">
                        {orders.length} {orders.length === 1 ? "order" : "orders"}
                      </dd>
                    </div>
                  </dl>
                  )}
                </section>

                {/* Quick cards */}
                <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-3">
                  <section className="flex h-full flex-col rounded-2xl border border-line bg-cream-card p-6">
                    <h2 className="font-serif text-2xl font-medium text-ink">
                      My orders
                    </h2>
                    <p className="mt-2 flex-1 text-sm font-light text-clay">
                      {orders.length > 0
                        ? `View your ${orders.length} Shopify ${orders.length === 1 ? "order" : "orders"}.`
                        : "Track future orders placed with Devama."}
                    </p>
                    <Link
                      href="/account/orders"
                      className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-maroon-deep underline underline-offset-2 hover:text-maroon"
                    >
                      View orders ↗
                    </Link>
                  </section>

                  <section className="flex h-full flex-col rounded-2xl border border-line bg-cream-card p-6">
                    <h2 className="font-serif text-2xl font-medium text-ink">
                      Wishlist
                    </h2>
                    <p className="mt-2 flex-1 text-sm font-light text-clay">
                      Return to the pieces you saved.
                    </p>
                    <Link
                      href="/wishlist"
                      className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-maroon-deep underline underline-offset-2 hover:text-maroon"
                    >
                      View wishlist ↗
                    </Link>
                  </section>

                  <section className="flex h-full flex-col rounded-2xl border border-line bg-cream-card p-6">
                    <h2 className="font-serif text-2xl font-medium text-ink">
                      Here to help
                    </h2>
                    <p className="mt-2 flex-1 text-sm font-light text-clay">
                      Find answers or ask a question.
                    </p>
                    <Link
                      href="/pages/contact-us"
                      className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-maroon-deep underline underline-offset-2 hover:text-maroon"
                    >
                      Contact support ↗
                    </Link>
                  </section>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
    </main>
  );
}
