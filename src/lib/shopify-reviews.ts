import { isShopifyConfigured, storefront } from "./shopify";

export type ProductReview = {
  id: string;
  name: string;
  city?: string;
  rating: number;
  text: string;
  productHandle?: string;
  isUserAdded?: boolean;
  source?: "shopify" | "local" | "sample";
};

const API_VERSION = "2025-07";

export function isShopifyAdminConfigured(): boolean {
  const hasDomain = Boolean(process.env.SHOPIFY_STORE_DOMAIN?.trim());
  const hasStaticToken = Boolean(process.env.SHOPIFY_ADMIN_ACCESS_TOKEN?.trim());
  const hasClientCreds = Boolean(
    process.env.SHOPIFY_ADMIN_CLIENT_ID?.trim() &&
      process.env.SHOPIFY_ADMIN_CLIENT_SECRET?.trim()
  );
  return hasDomain && (hasStaticToken || hasClientCreds);
}

let cachedAdminToken: { token: string; expiresAt: number } | null = null;

async function getAdminAccessToken(): Promise<string> {
  const staticToken = (process.env.SHOPIFY_ADMIN_ACCESS_TOKEN ?? "").trim();
  if (staticToken) return staticToken;

  if (cachedAdminToken && Date.now() < cachedAdminToken.expiresAt) {
    return cachedAdminToken.token;
  }

  const domain = (process.env.SHOPIFY_STORE_DOMAIN ?? "").trim();
  const clientId = (process.env.SHOPIFY_ADMIN_CLIENT_ID ?? "").trim();
  const clientSecret = (process.env.SHOPIFY_ADMIN_CLIENT_SECRET ?? "").trim();

  const res = await fetch(`https://${domain}/admin/oauth/access_token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      grant_type: "client_credentials",
      client_id: clientId,
      client_secret: clientSecret,
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Shopify token exchange failed (${res.status})`);
  }

  const json = (await res.json()) as {
    access_token?: string;
    expires_in?: number;
  };
  if (!json.access_token) {
    throw new Error("Shopify did not return an Admin API access token.");
  }

  const ttlMs = Math.max(60, (json.expires_in ?? 86400) - 300) * 1000;
  cachedAdminToken = {
    token: json.access_token,
    expiresAt: Date.now() + ttlMs,
  };
  return json.access_token;
}

type MetaobjectNode = {
  id: string;
  handle: string;
  fields: { key: string; value: string | null }[];
};

const REVIEWS_QUERY = /* GraphQL */ `
  query productReviews($first: Int!) {
    metaobjects(type: "review", first: $first) {
      nodes {
        id
        handle
        fields {
          key
          value
        }
      }
    }
  }
`;

function field(node: MetaobjectNode, key: string): string {
  return node.fields.find((f) => f.key === key)?.value?.trim() ?? "";
}

/**
 * Fetches reviews from Shopify `review` metaobjects (uncached so newly posted
 * reviews appear immediately). Matches either the exact `product_handle` or
 * general store-wide reviews without a `product_handle`.
 */
export async function listProductReviews(
  productHandle: string
): Promise<{ reviews: ProductReview[]; mode: "shopify" | "local" }> {
  if (!isShopifyConfigured()) {
    return { reviews: [], mode: "local" };
  }

  try {
    const data = await storefront<{ metaobjects: { nodes: MetaobjectNode[] } }>(
      REVIEWS_QUERY,
      { first: 50 },
      { noStore: true }
    );

    const mapped: ProductReview[] = [];
    for (const node of data.metaobjects.nodes) {
      const handleField = field(node, "product_handle");
      if (handleField && handleField !== productHandle) continue;

      const text = field(node, "quote") || field(node, "text");
      const name = field(node, "name") || field(node, "title") || "Customer";
      if (!text) continue;

      const rawRating = Number(field(node, "rating"));
      const rating =
        Number.isFinite(rawRating) && rawRating >= 1 && rawRating <= 5
          ? Math.round(rawRating)
          : 5;

      mapped.push({
        id: node.id || node.handle,
        name,
        city: field(node, "city") || undefined,
        rating,
        text,
        productHandle: handleField || undefined,
        source: "shopify",
      });
    }

    return { reviews: mapped, mode: "shopify" };
  } catch {
    return { reviews: [], mode: "local" };
  }
}

const CREATE_REVIEW_MUTATION = /* GraphQL */ `
  mutation createReview($metaobject: MetaobjectCreateInput!) {
    metaobjectCreate(metaobject: $metaobject) {
      metaobject {
        id
        handle
      }
      userErrors {
        field
        message
        code
      }
    }
  }
`;

export async function createProductReview(input: {
  productHandle: string;
  name: string;
  city?: string;
  rating: number;
  text: string;
}): Promise<{
  ok: boolean;
  mode: "shopify" | "local";
  review: ProductReview;
  error?: string;
}> {
  const localReview: ProductReview = {
    id: `local-${Date.now()}`,
    name: input.name,
    city: input.city,
    rating: input.rating,
    text: input.text,
    productHandle: input.productHandle,
    isUserAdded: true,
    source: "local",
  };

  if (!isShopifyAdminConfigured()) {
    return { ok: true, mode: "local", review: localReview };
  }

  const domain = (process.env.SHOPIFY_STORE_DOMAIN ?? "").trim();
  let token = "";
  try {
    token = await getAdminAccessToken();
  } catch (err) {
    return {
      ok: true,
      mode: "local",
      review: localReview,
      error: err instanceof Error ? err.message : "Could not obtain Admin token",
    };
  }

  const slug = `${input.productHandle}-${Date.now()}`
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .slice(0, 64);

  const fields: { key: string; value: string }[] = [
    { key: "title", value: input.name },
    { key: "quote", value: input.text },
    { key: "name", value: input.name },
    { key: "rating", value: String(input.rating) },
    { key: "product_handle", value: input.productHandle },
  ];
  if (input.city) {
    fields.push({ key: "city", value: input.city });
  }

  try {
    const res = await fetch(
      `https://${domain}/admin/api/${API_VERSION}/graphql.json`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Shopify-Access-Token": token,
        },
        body: JSON.stringify({
          query: CREATE_REVIEW_MUTATION,
          variables: {
            metaobject: {
              type: "review",
              handle: slug,
              fields,
              capabilities: { publishable: { status: "ACTIVE" } },
            },
          },
        }),
        cache: "no-store",
      }
    );

    if (!res.ok) {
      return {
        ok: true,
        mode: "local",
        review: localReview,
        error: `Shopify Admin API error ${res.status}`,
      };
    }

    const json = await res.json();
    const result = json?.data?.metaobjectCreate;
    if (json?.errors?.length || result?.userErrors?.length) {
      const msg =
        result?.userErrors?.[0]?.message ??
        json?.errors?.[0]?.message ??
        "Could not save review in Shopify.";
      return { ok: true, mode: "local", review: localReview, error: msg };
    }

    return {
      ok: true,
      mode: "shopify",
      review: {
        id: result?.metaobject?.id ?? slug,
        name: input.name,
        city: input.city,
        rating: input.rating,
        text: input.text,
        productHandle: input.productHandle,
        isUserAdded: true,
        source: "shopify",
      },
    };
  } catch (err) {
    return {
      ok: true,
      mode: "local",
      review: localReview,
      error: err instanceof Error ? err.message : "Network error",
    };
  }
}
