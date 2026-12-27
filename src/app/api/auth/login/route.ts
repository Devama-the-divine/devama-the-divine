import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  CA_STATE_COOKIE,
  CA_VERIFIER_COOKIE,
  discoverOpenId,
  generateCodeChallenge,
  generateCodeVerifier,
  generateState,
  getOrigin,
  isCustomerAccountConfigured,
} from "@/lib/shopify-customer-account";

export async function GET(request: Request) {
  if (!isCustomerAccountConfigured()) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const origin = getOrigin(request);
  const redirectUri = `${origin}/api/auth/callback`;
  const clientId = (process.env.SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID ?? "").trim();

  const verifier = generateCodeVerifier();
  const challenge = generateCodeChallenge(verifier);
  const state = generateState();

  const openid = await discoverOpenId();

  const authUrl = new URL(openid.authorization_endpoint);
  authUrl.searchParams.set("scope", "openid email customer-account-api:full");
  authUrl.searchParams.set("client_id", clientId);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("state", state);
  authUrl.searchParams.set("code_challenge", challenge);
  authUrl.searchParams.set("code_challenge_method", "S256");

  const cookieStore = await cookies();
  const cookieOpts = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 10,
  };
  cookieStore.set(CA_VERIFIER_COOKIE, verifier, cookieOpts);
  cookieStore.set(CA_STATE_COOKIE, state, cookieOpts);

  return NextResponse.redirect(authUrl);
}
