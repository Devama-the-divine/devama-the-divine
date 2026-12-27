import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  CA_ACCESS_COOKIE,
  CA_ID_COOKIE,
  CA_STATE_COOKIE,
  CA_VERIFIER_COOKIE,
  discoverOpenId,
  getOrigin,
  isCustomerAccountConfigured,
} from "@/lib/shopify-customer-account";

export async function GET(request: Request) {
  const origin = getOrigin(request);
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");

  if (!isCustomerAccountConfigured() || !code || !state) {
    return NextResponse.redirect(`${origin}/login?error=oauth_missing`);
  }

  const cookieStore = await cookies();
  const expectedState = cookieStore.get(CA_STATE_COOKIE)?.value;
  const verifier = cookieStore.get(CA_VERIFIER_COOKIE)?.value;

  cookieStore.delete(CA_STATE_COOKIE);
  cookieStore.delete(CA_VERIFIER_COOKIE);

  if (!expectedState || state !== expectedState || !verifier) {
    return NextResponse.redirect(`${origin}/login?error=oauth_state`);
  }

  try {
    const openid = await discoverOpenId();
    const clientId = (process.env.SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID ?? "").trim();
    const redirectUri = `${origin}/api/auth/callback`;

    const body = new URLSearchParams({
      grant_type: "authorization_code",
      client_id: clientId,
      redirect_uri: redirectUri,
      code,
      code_verifier: verifier,
    });

    const tokenRes = await fetch(openid.token_endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: body.toString(),
      cache: "no-store",
    });

    if (!tokenRes.ok) {
      return NextResponse.redirect(`${origin}/login?error=token_exchange`);
    }

    const tokenData = (await tokenRes.json()) as {
      access_token: string;
      id_token?: string;
      expires_in?: number;
    };

    const maxAge = Math.max(60, tokenData.expires_in ?? 3600);
    const cookieOpts = {
      httpOnly: true,
      sameSite: "lax" as const,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge,
    };

    cookieStore.set(CA_ACCESS_COOKIE, tokenData.access_token, cookieOpts);
    if (tokenData.id_token) {
      cookieStore.set(CA_ID_COOKIE, tokenData.id_token, cookieOpts);
    }

    return NextResponse.redirect(`${origin}/account`);
  } catch {
    return NextResponse.redirect(`${origin}/login?error=oauth_failed`);
  }
}
