import crypto from "crypto";

/**
 * Shopify Customer Account API (OAuth 2.0 + PKCE) helper.
 *
 * When SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID is set in env vars, the app
 * supports true Single Sign-On (passwordless email OTP / Shop Pay) that
 * shares the exact same session between Next.js and Shopify Checkout.
 */

export const CA_ACCESS_COOKIE = "dv_ca_access_token";
export const CA_ID_COOKIE = "dv_ca_id_token";
export const CA_VERIFIER_COOKIE = "dv_ca_verifier";
export const CA_STATE_COOKIE = "dv_ca_state";

export function isCustomerAccountConfigured(): boolean {
  return Boolean(
    process.env.SHOPIFY_STORE_DOMAIN?.trim() &&
      process.env.SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID?.trim()
  );
}

interface OpenIdConfig {
  authorization_endpoint: string;
  token_endpoint: string;
  end_session_endpoint: string;
}

interface CustomerAccountApiConfig {
  graphql_api: string;
}

export async function discoverOpenId(): Promise<OpenIdConfig> {
  const domain = (process.env.SHOPIFY_STORE_DOMAIN ?? "").trim();
  const res = await fetch(`https://${domain}/.well-known/openid-configuration`, {
    next: { revalidate: 3600 },
  });
  if (!res.ok) {
    throw new Error(`OpenID discovery failed (${res.status})`);
  }
  return (await res.json()) as OpenIdConfig;
}

export async function discoverCustomerApi(): Promise<CustomerAccountApiConfig> {
  const domain = (process.env.SHOPIFY_STORE_DOMAIN ?? "").trim();
  const res = await fetch(`https://${domain}/.well-known/customer-account-api`, {
    next: { revalidate: 3600 },
  });
  if (!res.ok) {
    throw new Error(`Customer Account API discovery failed (${res.status})`);
  }
  return (await res.json()) as CustomerAccountApiConfig;
}

export function generateCodeVerifier(): string {
  return crypto.randomBytes(32).toString("base64url");
}

export function generateCodeChallenge(verifier: string): string {
  return crypto.createHash("sha256").update(verifier).digest("base64url");
}

export function generateState(): string {
  return crypto.randomBytes(16).toString("hex");
}

export function getOrigin(request: Request): string {
  const envOrigin = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (envOrigin) return envOrigin.replace(/\/$/, "");
  const url = new URL(request.url);
  return `${url.protocol}//${url.host}`;
}

export async function fetchCustomerAccountProfile(accessToken: string) {
  const api = await discoverCustomerApi();
  const res = await fetch(api.graphql_api, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: accessToken,
    },
    body: JSON.stringify({
      query: /* GraphQL */ `
        query CustomerProfile {
          customer {
            id
            firstName
            lastName
            emailAddress {
              emailAddress
            }
            phoneNumber {
              phoneNumber
            }
            orders(first: 10, sortKey: PROCESSED_AT, reverse: true) {
              nodes {
                id
                number
                name
                processedAt
                financialStatus
                fulfillmentStatus
                statusPageUrl
                totalPrice {
                  amount
                  currencyCode
                }
                lineItems(first: 20) {
                  nodes { quantity }
                }
              }
            }
          }
        }
      `,
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Customer Account GraphQL failed (${res.status})`);
  }

  const json = await res.json();
  if (json.errors?.length) {
    throw new Error(json.errors.map((e: { message: string }) => e.message).join("; "));
  }

  const c = json.data?.customer;
  if (!c) return null;

  const firstName = c.firstName ?? "";
  const lastName = c.lastName ?? "";
  const email = c.emailAddress?.emailAddress ?? "";
  const name = `${firstName} ${lastName}`.trim() || (email ? email.split("@")[0] : "Devotee");

  return {
    user: {
      id: c.id,
      name,
      email,
      phone: c.phoneNumber?.phoneNumber ?? null,
    },
    orders: (c.orders?.nodes ?? []).map((o: {
      id: string;
      number: number;
      name: string;
      processedAt: string;
      financialStatus: string;
      fulfillmentStatus: string;
      statusPageUrl: string;
      totalPrice: { amount: string; currencyCode: string };
      lineItems: { nodes: { quantity: number }[] };
    }) => ({
      id: o.id,
      orderNumber: o.number,
      name: o.name,
      processedAt: o.processedAt,
      financialStatus: o.financialStatus,
      fulfillmentStatus: o.fulfillmentStatus,
      total: Number(o.totalPrice.amount),
      currencyCode: o.totalPrice.currencyCode,
      statusUrl: o.statusPageUrl,
      itemCount: o.lineItems.nodes.reduce((s, li) => s + li.quantity, 0),
    })),
  };
}
