import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { customerCookieName, isShopifyConfigured } from "@/lib/shopify-auth";
import { storefront } from "@/lib/shopify";
import {
  CA_ACCESS_COOKIE,
  discoverCustomerApi,
  isCustomerAccountConfigured,
} from "@/lib/shopify-customer-account";

function splitName(fullName: string): { firstName: string; lastName: string } {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { firstName: "", lastName: "" };
  if (parts.length === 1) return { firstName: parts[0], lastName: "" };
  return { firstName: parts[0], lastName: parts.slice(1).join(" ") };
}

export async function PATCH(request: Request) {
  let body: { name?: unknown; phone?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim().slice(0, 100) : "";
  const phone = typeof body.phone === "string" ? body.phone.trim().slice(0, 30) : "";

  if (!name) {
    return NextResponse.json(
      { error: "Please enter your name." },
      { status: 400 }
    );
  }

  const { firstName, lastName } = splitName(name);
  const cookieStore = await cookies();

  // 1. Shopify Customer Account API SSO session
  if (isCustomerAccountConfigured()) {
    const caToken = cookieStore.get(CA_ACCESS_COOKIE)?.value;
    if (caToken) {
      try {
        const api = await discoverCustomerApi();
        const res = await fetch(api.graphql_api, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: caToken,
          },
          body: JSON.stringify({
            query: /* GraphQL */ `
              mutation CustomerUpdate($input: CustomerUpdateInput!) {
                customerUpdate(input: $input) {
                  customer {
                    id
                    firstName
                    lastName
                  }
                  userErrors {
                    field
                    message
                  }
                }
              }
            `,
            variables: {
              input: {
                firstName,
                lastName,
              },
            },
          }),
          cache: "no-store",
        });

        if (!res.ok) {
          return NextResponse.json(
            { error: `Shopify error (${res.status}). Please sign in again.` },
            { status: 502 }
          );
        }

        const json = await res.json();
        const userErrors = json?.data?.customerUpdate?.userErrors ?? [];
        if (json?.errors?.length || userErrors.length) {
          const msg =
            userErrors[0]?.message ??
            json?.errors?.[0]?.message ??
            "Could not update profile in Shopify.";
          return NextResponse.json({ error: msg }, { status: 400 });
        }

        return NextResponse.json({
          ok: true,
          mode: "shopify",
          user: { firstName, lastName, name: `${firstName} ${lastName}`.trim() },
        });
      } catch (err) {
        return NextResponse.json(
          { error: err instanceof Error ? err.message : "Update failed." },
          { status: 500 }
        );
      }
    }
  }

  // 2. Legacy Storefront customer access token session
  if (isShopifyConfigured()) {
    const token = cookieStore.get(customerCookieName())?.value;
    if (token) {
      try {
        const customerInput: {
          firstName: string;
          lastName: string;
          phone?: string;
        } = { firstName, lastName };
        if (phone) customerInput.phone = phone;

        const data = await storefront<{
          customerUpdate: {
            customer: { id: string; firstName: string; lastName: string; phone: string | null } | null;
            customerUserErrors: { message: string }[];
          };
        }>(
          /* GraphQL */ `
            mutation customerUpdate($customerAccessToken: String!, $customer: CustomerUpdateInput!) {
              customerUpdate(customerAccessToken: $customerAccessToken, customer: $customer) {
                customer { id firstName lastName phone }
                customerUserErrors { message }
              }
            }
          `,
          { customerAccessToken: token, customer: customerInput },
          { noStore: true }
        );

        const errs = data.customerUpdate.customerUserErrors;
        if (errs?.length) {
          return NextResponse.json({ error: errs[0].message }, { status: 400 });
        }

        return NextResponse.json({
          ok: true,
          mode: "shopify",
          user: {
            firstName,
            lastName,
            name: `${firstName} ${lastName}`.trim(),
            phone: data.customerUpdate.customer?.phone ?? null,
          },
        });
      } catch (err) {
        return NextResponse.json(
          { error: err instanceof Error ? err.message : "Update failed." },
          { status: 500 }
        );
      }
    }
  }

  return NextResponse.json(
    { error: "Please sign in to edit your profile." },
    { status: 401 }
  );
}
