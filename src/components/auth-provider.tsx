"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
} from "react";
import type { ShopifyOrderSummary } from "@/lib/shopify-auth";

export type AuthUser = {
  id?: string;
  name: string;
  email: string;
  phone?: string | null;
};

type AuthMode = "loading" | "demo" | "shopify";

type AuthContextValue = {
  mode: AuthMode;
  /** True when Shopify Customer Account API SSO env vars are configured. */
  ssoEnabled: boolean;
  /** True after the initial /api/auth session check has completed. */
  ready: boolean;
  user: AuthUser | null;
  orders: ShopifyOrderSummary[];
  isLoggedIn: boolean;
  error: string | null;
  /** Local/demo login helper kept for compatibility */
  login: (user: AuthUser) => void;
  /** Real Shopify email + password login */
  signIn: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  /** Real Shopify email + password registration */
  signUp: (input: {
    name: string;
    email: string;
    password: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const STORAGE_KEY = "devama_user";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<AuthMode>("loading");
  const [ssoEnabled, setSsoEnabled] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [orders, setOrders] = useState<ShopifyOrderSummary[]>([]);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/auth", { cache: "no-store" });
      const data = await res.json();
      setSsoEnabled(Boolean(data.ssoEnabled));
      if (data.mode === "shopify") {
        setMode("shopify");
        setUser(data.user ?? null);
        setOrders(data.orders ?? []);
        setError(null);
        return;
      }
      setMode("demo");
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) setUser(JSON.parse(raw) as AuthUser);
      } catch {
        /* ignore corrupt data */
      }
    } catch {
      setMode("demo");
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) setUser(JSON.parse(raw) as AuthUser);
      } catch {
        /* ignore corrupt data */
      }
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const login = useCallback((u: AuthUser) => {
    setUser(u);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
    } catch {}
  }, []);

  const signIn = useCallback(
    async (email: string, password: string) => {
      setError(null);
      if (mode !== "shopify") {
        login({ name: email.split("@")[0] || "Devotee", email });
        return { ok: true };
      }
      try {
        const res = await fetch("/api/auth", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "login", email, password }),
        });
        const data = await res.json();
        if (!res.ok || data.error) {
          const msg = data.error || "Invalid email or password.";
          setError(msg);
          return { ok: false, error: msg };
        }
        setUser(data.user ?? null);
        setOrders(data.orders ?? []);
        return { ok: true };
      } catch {
        const msg = "Unable to sign in right now. Please try again.";
        setError(msg);
        return { ok: false, error: msg };
      }
    },
    [mode, login]
  );

  const signUp = useCallback(
    async (input: { name: string; email: string; password: string }) => {
      setError(null);
      if (mode !== "shopify") {
        login({ name: input.name || input.email.split("@")[0], email: input.email });
        return { ok: true };
      }
      try {
        const res = await fetch("/api/auth", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "signup", ...input }),
        });
        const data = await res.json();
        if (!res.ok || data.error) {
          const msg = data.error || "Could not create account.";
          setError(msg);
          return { ok: false, error: msg };
        }
        setUser(data.user ?? null);
        setOrders(data.orders ?? []);
        return { ok: true };
      } catch {
        const msg = "Unable to create account right now. Please try again.";
        setError(msg);
        return { ok: false, error: msg };
      }
    },
    [mode, login]
  );

  const logout = useCallback(async () => {
    setError(null);
    if (ssoEnabled) {
      window.location.href = "/api/auth/logout";
      return;
    }
    if (mode === "shopify") {
      try {
        await fetch("/api/auth", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "logout" }),
        });
      } catch {}
    }
    setUser(null);
    setOrders([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
  }, [mode, ssoEnabled]);

  const value = useMemo<AuthContextValue>(
    () => ({
      mode,
      ssoEnabled,
      ready: mode !== "loading",
      user,
      orders,
      isLoggedIn: !!user,
      error,
      login,
      signIn,
      signUp,
      logout,
      refresh,
    }),
    [mode, ssoEnabled, user, orders, error, login, signIn, signUp, logout, refresh]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
