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
import { customerCookieName, shopifyCustomerLogout } from "@/lib/shopify-auth";
import { cartCookieName } from "@/lib/shopify-cart";

export async function GET(request: Request) {
  const origin = getOrigin(request);
  const cookieStore = await cookies();

  const idToken = cookieStore.get(CA_ID_COOKIE)?.value;
  const legacyToken = cookieStore.get(customerCookieName())?.value;

  // Revoke legacy Storefront customer token if present
  if (legacyToken) {
    await shopifyCustomerLogout(legacyToken).catch(() => {});
  }

  // Clear ALL auth + cart cookies so sign-out is always complete
  cookieStore.delete(CA_ACCESS_COOKIE);
  cookieStore.delete(CA_ID_COOKIE);
  cookieStore.delete(CA_STATE_COOKIE);
  cookieStore.delete(CA_VERIFIER_COOKIE);
  cookieStore.delete(customerCookieName());
  cookieStore.delete(cartCookieName());

  if (isCustomerAccountConfigured() && idToken) {
    try {
      const openid = await discoverOpenId();
      const logoutUrl = new URL(openid.end_session_endpoint);
      logoutUrl.searchParams.set("id_token_hint", idToken);
      logoutUrl.searchParams.set("post_logout_redirect_uri", origin);
      return NextResponse.redirect(logoutUrl);
    } catch {
      /* fall through to home */
    }
  }

  return NextResponse.redirect(origin);
}
