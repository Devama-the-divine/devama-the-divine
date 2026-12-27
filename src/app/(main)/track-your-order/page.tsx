import Link from "next/link";
import OrderTracker from "@/components/track/order-tracker";

export const metadata = { title: "Track Your Order — Devama The Divine" };

export default function TrackOrderPage() {
  return (
    <main className="min-h-screen bg-cream">
      <div className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6 sm:pt-10 lg:px-8">
        <nav aria-label="Breadcrumb" className="text-[11px] text-clay sm:text-xs">
          <Link href="/" className="hover:text-maroon">
            Home
          </Link>
          <span className="px-1.5">/</span>
          <span className="text-ink/70">Track Your Order</span>
        </nav>

        <header className="mt-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-terracotta">
            Live Order Tracking
          </p>
          <h1 className="mt-2 font-sans text-3xl font-bold tracking-[-0.03em] text-ink sm:text-5xl">
            Track your orders
          </h1>
          <p className="mt-2 max-w-lg text-sm text-clay">
            See all your Devama orders and follow every step from order placed
            to doorstep delivery.
          </p>
        </header>

        <OrderTracker />
      </div>
    </main>
  );
}
