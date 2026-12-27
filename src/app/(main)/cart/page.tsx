import Link from "next/link";
import CartContents from "@/components/cart/cart-contents";
import ProductCard from "@/components/product-card";
import { getDemoCart } from "@/lib/demo-cart";
import { getProducts, isShopifyConfigured } from "@/lib/shopify";

export const metadata = { title: "Shopping Cart — Devama The Divine" };

export default async function CartPage() {
  const initialItems = isShopifyConfigured() ? [] : getDemoCart();
  const suggestions = (await getProducts()).slice(0, 4);

  return (
    <main className="min-h-screen bg-cream">
      <div className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6 sm:pt-10 lg:px-8">
        <header>
          <h1 className="font-sans text-3xl font-bold tracking-[-0.03em] text-ink sm:text-4xl">
            Shopping Cart
          </h1>
        </header>

        {/* Clean Cart Table + Order Summary */}
        <CartContents initialItems={initialItems} />

        {/* Subtle CTA Banner inspired by reference */}
        <section className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-line/80 pt-10">
          <div>
            <p className="text-[11px] font-medium text-clay">
              Need help choosing?
            </p>
            <h2 className="mt-1 font-sans text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Personal Sacred Guidance
            </h2>
          </div>
          <Link
            href="/pages/contact-us"
            className="rounded-full bg-coal px-6 py-2.5 text-xs font-semibold text-cream transition-colors hover:bg-maroon"
          >
            Let&rsquo;s Talk!
          </Link>
        </section>

        {/* Suggestions */}
        <section className="mt-14">
          <h2 className="font-sans text-lg font-bold text-ink">
            You may also like
          </h2>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {suggestions.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
