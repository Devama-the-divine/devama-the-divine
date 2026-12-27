import { storefront, isShopifyConfigured } from "./shopify";

const CUSTOMER_COOKIE = "dv_customer_token";

export function customerCookieName(): string {
  return CUSTOMER_COOKIE;
}

export interface ShopifyOrderSummary {
  id: string;
  orderNumber: number;
  name: string;
  processedAt: string;
  financialStatus: string;
  fulfillmentStatus: string;
  total: number;
  currencyCode: string;
  statusUrl: string;
  itemCount: number;
}

export interface ShopifyCustomer {
  id: string;
  name: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  orders: ShopifyOrderSummary[];
}

export interface CustomerTokenResult {
  accessToken: string;
  expiresAt: string;
}

function splitName(fullName: string): { firstName: string; lastName: string } {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { firstName: "", lastName: "" };
  if (parts.length === 1) return { firstName: parts[0], lastName: "" };
  return { firstName: parts[0], lastName: parts.slice(1).join(" ") };
}

export async function shopifyCustomerCreate(input: {
  name: string;
  email: string;
  password: string;
}): Promise<void> {
  const { firstName, lastName } = splitName(input.name);
  const data = await storefront<{
    customerCreate: {
      customer: { id: string } | null;
      customerUserErrors: { message: string }[];
    };
  }>(
    /* GraphQL */ `
      mutation customerCreate($input: CustomerCreateInput!) {
        customerCreate(input: $input) {
          customer { id }
          customerUserErrors { message }
        }
      }
    `,
    {
      input: {
        email: input.email,
        password: input.password,
        firstName: firstName || undefined,
        lastName: lastName || undefined,
      },
    },
    { noStore: true }
  );

  if (data.customerCreate.customerUserErrors.length || !data.customerCreate.customer) {
    throw new Error(
      data.customerCreate.customerUserErrors.map((e) => e.message).join("; ") ||
        "Could not create account"
    );
  }
}

export async function shopifyCustomerLogin(input: {
  email: string;
  password: string;
}): Promise<CustomerTokenResult> {
  const data = await storefront<{
    customerAccessTokenCreate: {
      customerAccessToken: CustomerTokenResult | null;
      customerUserErrors: { message: string }[];
    };
  }>(
    /* GraphQL */ `
      mutation customerAccessTokenCreate($input: CustomerAccessTokenCreateInput!) {
        customerAccessTokenCreate(input: $input) {
          customerAccessToken {
            accessToken
            expiresAt
          }
          customerUserErrors { message }
        }
      }
    `,
    { input },
    { noStore: true }
  );

  const errs = data.customerAccessTokenCreate.customerUserErrors;
  const token = data.customerAccessTokenCreate.customerAccessToken;
  if (errs.length || !token) {
    throw new Error(
      errs.map((e) => e.message).join("; ") || "Invalid email or password"
    );
  }
  return token;
}

export async function shopifyCustomerGet(
  accessToken: string
): Promise<ShopifyCustomer | null> {
  const data = await storefront<{
    customer: {
      id: string;
      firstName: string | null;
      lastName: string | null;
      email: string | null;
      phone: string | null;
      orders: {
        nodes: {
          id: string;
          orderNumber: number;
          name: string;
          processedAt: string;
          financialStatus: string;
          fulfillmentStatus: string;
          statusUrl: string;
          totalPrice: { amount: string; currencyCode: string };
          lineItems: { nodes: { quantity: number }[] };
        }[];
      };
    } | null;
  }>(
    /* GraphQL */ `
      query customer($accessToken: String!) {
        customer(customerAccessToken: $accessToken) {
          id
          firstName
          lastName
          email
          phone
          orders(first: 10, sortKey: PROCESSED_AT, reverse: true) {
            nodes {
              id
              orderNumber
              name
              processedAt
              financialStatus
              fulfillmentStatus
              statusUrl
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
    { accessToken },
    { noStore: true }
  );

  const c = data.customer;
  if (!c) return null;

  const firstName = c.firstName ?? "";
  const lastName = c.lastName ?? "";
  const fullName = `${firstName} ${lastName}`.trim();

  return {
    id: c.id,
    firstName,
    lastName,
    name: fullName || (c.email ? c.email.split("@")[0] : "Devotee"),
    email: c.email ?? "",
    phone: c.phone ?? null,
    orders: c.orders.nodes.map((o) => ({
      id: o.id,
      orderNumber: o.orderNumber,
      name: o.name,
      processedAt: o.processedAt,
      financialStatus: o.financialStatus,
      fulfillmentStatus: o.fulfillmentStatus,
      total: Number(o.totalPrice.amount),
      currencyCode: o.totalPrice.currencyCode,
      statusUrl: o.statusUrl,
      itemCount: o.lineItems.nodes.reduce((sum, li) => sum + li.quantity, 0),
    })),
  };
}

export async function shopifyCustomerLogout(accessToken: string): Promise<void> {
  await storefront<{
    customerAccessTokenDelete: {
      deletedAccessToken: string | null;
      userErrors: { message: string }[];
    };
  }>(
    /* GraphQL */ `
      mutation customerAccessTokenDelete($accessToken: String!) {
        customerAccessTokenDelete(customerAccessToken: $accessToken) {
          deletedAccessToken
          userErrors { message }
        }
      }
    `,
    { accessToken },
    { noStore: true }
  );
}

export { isShopifyConfigured };
