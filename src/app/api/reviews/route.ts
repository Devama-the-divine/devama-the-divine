import { NextResponse } from "next/server";
import { getDb, isMongoConfigured } from "@/lib/mongodb";

type ReviewDoc = {
  productHandle: string;
  name: string;
  city?: string;
  rating: number;
  text: string;
  createdAt: Date;
};

const COLLECTION = "reviews";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const handle = (searchParams.get("handle") ?? "").trim();

  if (!isMongoConfigured()) {
    return NextResponse.json({
      mode: "local",
      reviews: [],
    });
  }

  try {
    const db = await getDb();
    const filter = handle ? { productHandle: handle } : {};
    const docs = await db
      .collection<ReviewDoc>(COLLECTION)
      .find(filter)
      .sort({ createdAt: -1 })
      .limit(50)
      .toArray();

    const reviews = docs.map((d) => ({
      id: d._id.toString(),
      productHandle: d.productHandle,
      name: d.name,
      city: d.city || undefined,
      rating: d.rating,
      text: d.text,
      createdAt: d.createdAt?.toISOString?.() ?? undefined,
      source: "mongodb" as const,
    }));

    return NextResponse.json({
      mode: "mongodb",
      reviews,
    });
  } catch (err) {
    return NextResponse.json(
      {
        mode: "local",
        reviews: [],
        error: err instanceof Error ? err.message : "Database error",
      },
      { status: 500 }
    );
  }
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

  if (!isMongoConfigured()) {
    return NextResponse.json({
      ok: true,
      mode: "local",
      review: {
        id: `local-${Date.now()}`,
        productHandle,
        name,
        city,
        rating,
        text,
        isUserAdded: true,
        source: "local",
      },
    });
  }

  try {
    const db = await getDb();
    const doc: ReviewDoc = {
      productHandle,
      name,
      ...(city ? { city } : {}),
      rating,
      text,
      createdAt: new Date(),
    };

    const result = await db.collection<ReviewDoc>(COLLECTION).insertOne(doc);

    return NextResponse.json({
      ok: true,
      mode: "mongodb",
      review: {
        id: result.insertedId.toString(),
        productHandle,
        name,
        city,
        rating,
        text,
        createdAt: doc.createdAt.toISOString(),
        isUserAdded: true,
        source: "mongodb",
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Could not save review.",
      },
      { status: 500 }
    );
  }
}
