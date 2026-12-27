import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Reveal from "@/components/reveal";
import ProductHero from "@/components/pdp/product-hero";
import ProductDescription from "@/components/pdp/product-description";
import ProductReviews from "@/components/pdp/product-reviews";
import ProductCard from "@/components/product-card";
import { getProduct, getProducts, type ProductFull } from "@/lib/shopify";
import {
  getDescriptionSummary,
  parseProductDescription,
  stripEmojis,
} from "@/lib/description";
import { inr } from "@/lib/format";

export async function generateStaticParams() {
  // Known sample handles; Shopify-backed handles resolve at request time.
  const { products } = await import("@/lib/sample-data");
  return products.map((p) => ({ handle: p.handle }));
}

const SITE_URL = "https://devamathedivine.com";

async function cachedProductMetadata(handle: string): Promise<ProductFull | null> {
  return getProduct(handle);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ handle: string }>;
}): Promise<Metadata> {
  const { handle } = await params;
  const product = await cachedProductMetadata(handle);
  if (!product) return { title: "Product — Devama The Divine" };

  const cleanBlocks = parseProductDescription(
    product.description,
    product.descriptionHtml
  );
  const cleanSnippet =
    getDescriptionSummary(cleanBlocks, 150) ||
    stripEmojis(product.description).slice(0, 150);
  const description = `Shop ${product.title} · ${inr(product.price)}. ${cleanSnippet}`;
  const url = `${SITE_URL}/products/${product.handle}`;
  return {
    title: `${product.title} — Devama The Divine`,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: product.title,
      description,
      url,
      type: "website",
      images: [{ url: product.image, alt: product.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: product.title,
      description,
      images: [product.image],
    },
  };
}

/** Google-rich-result product data. Safe: server data, JSON-escaped. */
function ProductJsonLd({
  product,
}: {
  product: Awaited<ReturnType<typeof getProduct>>;
}) {
  if (!product) return null;
  const json = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    image: product.images.map((i) => i.url),
    description: product.description,
    sku: product.handle,
    brand: { "@type": "Brand", name: "Devama The Divine" },
    offers: {
      "@type": "Offer",
      url: `${SITE_URL}/products/${product.handle}`,
      priceCurrency: "INR",
      price: product.price,
      availability:
        product.availableForSale === false
          ? "https://schema.org/OutOfStock"
          : "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
    },
  }).replace(/</g, "\\u003c");

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle } = await params;
  const product = await getProduct(handle);
  if (!product) notFound();

  const all = await getProducts("edit");
  const related = all.filter((p) => p.handle !== product.handle).slice(0, 3);
  const descriptionBlocks = parseProductDescription(
    product.description,
    product.descriptionHtml
  );

  return (
    <>
      <ProductJsonLd product={product} />
      <main className="bg-cream">
        <div className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 sm:pt-10 lg:px-8">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="text-[11px] text-clay sm:text-xs"
          >
            <a href="/" className="hover:text-maroon">Home</a>
            <span className="px-1.5">/</span>
            <span>{product.category}</span>
            <span className="px-1.5">/</span>
            <span className="text-ink/70">{product.title}</span>
          </nav>

          {/* Product */}
          <ProductHero product={product} />

          {/* Product Details — neatly formatted, emoji-free description */}
          {descriptionBlocks.length > 0 && (
            <Reveal className="mt-12">
              <section
                id="details"
                className="rounded-3xl border border-line bg-cream-card p-6 sm:p-10"
              >
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-deep">
                  Product Information
                </p>
                <h2 className="mt-2 font-serif text-2xl font-semibold text-ink sm:text-3xl">
                  About {stripEmojis(product.title)}
                </h2>
                <div className="mt-6 max-w-3xl border-t border-line pt-6">
                  <ProductDescription blocks={descriptionBlocks} />
                </div>
              </section>
            </Reveal>
          )}

          {/* Customer Reviews */}
          <Reveal className="mt-12">
            <ProductReviews
              productHandle={product.handle}
              productTitle={product.title}
            />
          </Reveal>

          {/* Related products */}
          <Reveal className="mt-16">
            <section id="related">
              <h2 className="font-serif text-3xl font-medium text-ink sm:text-4xl">
                Continue your sacred journey
              </h2>
              <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-3 lg:gap-x-6">
                {related.map((p) => (
                  <ProductCard key={p.id} product={p} notePrefix="" />
                ))}
              </div>
            </section>
          </Reveal>
        </div>
      </main>
    </>
  );
}
