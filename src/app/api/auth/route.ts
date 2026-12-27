import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  customerCookieName,
  isShopifyConfigured,
  shopifyCustomerCreate,
  shopifyCustomerGet,
  shopifyCustomerLogin,
  shopifyCustomerLogout,
} from "@/lib/shopify-auth";
import {
  CA_ACCESS_COOKIE,
  fetchCustomerAccountProfile,
  isCustomerAccountConfigured,
} from "@/lib/shopify-customer-account";

type AuthBody = {
  action: "login" | "signup" | "logout";
  name?: string;
  email?: string;
  password?: string;
};

export async function GET() {
  const ssoEnabled = isCustomerAccountConfigured();

  // Prefer Shopify Customer Account API SSO session when active
  if (ssoEnabled) {
    const cookieStore = await cookies();
    const caToken = cookieStore.get(CA_ACCESS_COOKIE)?.value;
    if (caToken) {
      try {
        const profile = await fetchCustomerAccountProfile(caToken);
        if (profile) {
          return NextResponse.json({
            mode: "shopify",
            ssoEnabled,
            user: profile.user,
            orders: profile.orders,
          });
        }
      } catch {
        cookieStore.delete(CA_ACCESS_COOKIE);
      }
    }
  }

  if (!isShopifyConfigured()) {
    return NextResponse.json({ mode: "demo", ssoEnabled, user: null, orders: [] });
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(customerCookieName())?.value;

  if (!token) {
    return NextResponse.json({ mode: "shopify", ssoEnabled, user: null, orders: [] });
  }

  try {
    const customer = await shopifyCustomerGet(token);
    if (!customer) {
      cookieStore.delete(customerCookieName());
      return NextResponse.json({ mode: "shopify", ssoEnabled, user: null, orders: [] });
    }
    return NextResponse.json({
      mode: "shopify",
      ssoEnabled,
      user: {
        id: customer.id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
      },
      orders: customer.orders,
    });
  } catch {
    return NextResponse.json({ mode: "shopify", ssoEnabled, user: null, orders: [] });
  }
}

export async function POST(request: Request) {
  let body: AuthBody;
  try {
    body = (await request.json()) as AuthBody;
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  if (!isShopifyConfigured()) {
    return NextResponse.json({ mode: "demo", muted: true });
  }

  const cookieStore = await cookies();
  const name = customerCookieName();

  try {
    if (body.action === "logout") {
      const existing = cookieStore.get(name)?.value;
      if (existing) {
        await shopifyCustomerLogout(existing).catch(() => {});
      }
      cookieStore.delete(name);
      return NextResponse.json({ mode: "shopify", user: null, orders: [] });
    }

    const email = body.email?.trim() ?? "";
    const password = body.password ?? "";

    if (!email || !password) {
      return NextResponse.json(
        { error: "Please enter both email and password." },
        { status: 400 }
      );
    }

    if (body.action === "signup") {
      await shopifyCustomerCreate({
        name: body.name?.trim() ?? "",
        email,
        password,
      });
    } else if (body.action !== "login") {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    const token = await shopifyCustomerLogin({ email, password });
    const customer = await shopifyCustomerGet(token.accessToken);

    const maxAge = Math.max(
      60,
      Math.floor((new Date(token.expiresAt).getTime() - Date.now()) / 1000)
    );

    cookieStore.set(name, token.accessToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge,
    });

    return NextResponse.json({
      mode: "shopify",
      user: customer
        ? {
            id: customer.id,
            name: customer.name,
            email: customer.email,
            phone: customer.phone,
          }
        : { name: body.name?.trim() || email.split("@")[0], email },
      orders: customer?.orders ?? [],
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Authentication failed" },
      { status: 401 }
    );
  }
}
