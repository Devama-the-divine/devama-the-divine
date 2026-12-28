import { NextResponse } from "next/server";
import {
  createProductReview,
  isShopifyAdminConfigured,
  listProductReviews,
} from "@/lib/shopify-reviews";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const handle = (searchParams.get("handle") ?? "").trim();

  const { reviews, mode } = await listProductReviews(handle);
  return NextResponse.json({
    mode,
    adminConfigured: isShopifyAdminConfigured(),
    reviews,
  });
}

export async function POST(req: Request) {
  let body: {
    productHandle?: unknown;
    name?: unknown;
    city?: unknown;
    rating?: unknown;
    text?: unknown;
  };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const productHandle =
    typeof body.productHandle === "string" ? body.productHandle.trim() : "";
  const name =
    typeof body.name === "string" ? body.name.trim().slice(0, 80) : "";
  const city =
    typeof body.city === "string" && body.city.trim()
      ? body.city.trim().slice(0, 60)
      : undefined;
  const text =
    typeof body.text === "string" ? body.text.trim().slice(0, 1200) : "";
  const rawRating = Number(body.rating);

  if (!Number.isFinite(rawRating) || rawRating < 1 || rawRating > 5) {
    return NextResponse.json(
      { error: "Please select a star rating between 1 and 5." },
      { status: 400 }
    );
  }
  const rating = Math.round(rawRating);

  if (!productHandle) {
    return NextResponse.json(
      { error: "Missing product handle." },
      { status: 400 }
    );
  }
  if (!name || text.length < 10) {
    return NextResponse.json(
      { error: "Please add your name and a review of at least 10 characters." },
      { status: 400 }
    );
  }

  const result = await createProductReview({
    productHandle,
    name,
    city,
    rating,
    text,
  });

  return NextResponse.json(result);
}
