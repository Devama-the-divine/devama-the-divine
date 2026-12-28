import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

type PolicyDoc = {
  title: string;
  eyebrow: string;
  updated: string;
  intro: string;
  sections: { heading: string; body: string[] }[];
};

const POLICIES: Record<string, PolicyDoc> = {
  "privacy-policy": {
    eyebrow: "Legal & Privacy",
    title: "Privacy Policy",
    updated: "Last updated: December 2026",
    intro:
      "Devama The Divine respects your privacy and handles your personal information responsibly when you browse, sign in, or place an order with us.",
    sections: [
      {
        heading: "Information we collect",
        body: [
          "When you place an order or create an account, we may collect your name, email address, phone number, shipping address, and order details through Shopify.",
          "If you submit a product review or contact enquiry, we store the information you voluntarily provide solely to display feedback or respond to your request.",
        ],
      },
      {
        heading: "How we use your information",
        body: [
          "To process and fulfill your orders, provide live delivery tracking, respond to customer support requests, and keep your account secure.",
          "We do not sell your personal information to third parties.",
        ],
      },
      {
        heading: "Payments & security",
        body: [
          "All checkout and payment details are processed securely through Shopify Checkout. We never store your card or UPI credentials on our servers.",
        ],
      },
      {
        heading: "Contact us",
        body: [
          "For any privacy-related requests, please email devamathedivine@gmail.com.",
        ],
      },
    ],
  },
  "refund-policy": {
    eyebrow: "Returns & Care",
    title: "Refund & Return Policy",
    updated: "Last updated: December 2026",
    intro:
      "We take great care in inspecting and packing every sacred piece before dispatch. Please review the terms below if you receive a damaged or incorrect item.",
    sections: [
      {
        heading: "Eligibility for returns or replacements",
        body: [
          "If your order arrives damaged, defective, or incorrect, please contact us within 48 hours of delivery with your order number and clear unboxing photos or a short video.",
          "Because many of our pieces are consecrated or personal spiritual items, unused items in their original packaging are generally eligible for review.",
        ],
      },
      {
        heading: "Refund timeline",
        body: [
          "Once an eligible return or cancellation is approved, refunds are initiated back to your original payment method via Shopify within 5–7 business days.",
        ],
      },
      {
        heading: "How to request support",
        body: [
          "Write to devamathedivine@gmail.com or visit our Contact Us page with your order ID for prompt assistance.",
        ],
      },
    ],
  },
  "shipping-policy": {
    eyebrow: "Delivery Information",
    title: "Shipping Policy",
    updated: "Last updated: December 2026",
    intro:
      "Every Devama The Divine order is packed thoughtfully and dispatched through trusted courier partners across India.",
    sections: [
      {
        heading: "Order processing",
        body: [
          "Orders are typically prepared, quality-checked, and dispatched within 1–3 business days after confirmation (excluding Sundays and public holidays).",
        ],
      },
      {
        heading: "Estimated delivery times",
        body: [
          "Metro & major cities: usually 3–5 business days after dispatch.",
          "Other locations across India: usually 5–8 business days depending on courier serviceability.",
        ],
      },
      {
        heading: "Shipping charges & tracking",
        body: [
          "Applicable shipping fees are calculated transparently at checkout. Once shipped, you can track your order anytime on the Track Your Order page using your signed-in account.",
        ],
      },
    ],
  },
  "terms-of-service": {
    eyebrow: "Store Terms",
    title: "Terms of Service",
    updated: "Last updated: December 2026",
    intro:
      "By accessing or purchasing from Devama The Divine, you agree to the following store terms and conditions.",
    sections: [
      {
        heading: "Products & authenticity",
        body: [
          "Natural Rudraksha beads, Karungali wood, and gemstones may exhibit slight organic variations in shape, grain, or tone. Such variations are natural marks of authenticity.",
        ],
      },
      {
        heading: "Orders & pricing",
        body: [
          "Prices shown on the storefront are in INR and final payable totals (including any applicable shipping or taxes) are confirmed on Shopify Checkout before payment.",
        ],
      },
      {
        heading: "Spiritual & informational note",
        body: [
          "Descriptions regarding traditional spiritual practices are shared for cultural and informational context only and do not constitute medical, legal, or financial advice.",
        ],
      },
      {
        heading: "Support",
        body: [
          "Questions about these terms can be directed to devamathedivine@gmail.com.",
        ],
      },
    ],
  },
};

export function generateStaticParams() {
  return Object.keys(POLICIES).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const doc = POLICIES[slug];
  if (!doc) return { title: "Policy — Devama The Divine" };
  return {
    title: `${doc.title} — Devama The Divine`,
    description: doc.intro,
  };
}

export default async function PolicyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const doc = POLICIES[slug];
  if (!doc) notFound();

  return (
    <main className="min-h-screen bg-cream">
      <div className="mx-auto max-w-4xl px-4 pb-20 pt-8 sm:px-6 sm:pt-12 lg:px-8">
        <nav aria-label="Breadcrumb" className="text-[11px] text-clay sm:text-xs">
          <Link href="/" className="hover:text-maroon">
            Home
          </Link>
          <span className="px-1.5">/</span>
          <span className="text-ink/75">{doc.title}</span>
        </nav>

        <header className="mt-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-terracotta">
            {doc.eyebrow}
          </p>
          <h1 className="mt-2 font-serif text-4xl font-medium tracking-tight text-ink sm:text-5xl">
            {doc.title}
          </h1>
          <p className="mt-2 text-xs text-clay">{doc.updated}</p>
        </header>

        <article className="mt-8 rounded-3xl border border-line bg-cream-card p-6 shadow-[0_8px_28px_-18px_rgba(22,18,16,0.12)] sm:p-10">
          <p className="text-sm leading-relaxed text-ink/85 sm:text-[15px]">
            {doc.intro}
          </p>

          <div className="mt-8 space-y-7 border-t border-line pt-7">
            {doc.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="font-serif text-2xl font-semibold text-ink">
                  {section.heading}
                </h2>
                <div className="mt-2.5 space-y-2.5">
                  {section.body.map((p, i) => (
                    <p
                      key={i}
                      className="text-sm leading-relaxed text-clay sm:text-[15px]"
                    >
                      {p}
                    </p>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-line pt-6">
            <Link
              href="/pages/contact-us"
              className="rounded-full bg-coal px-6 py-2.5 text-xs font-semibold text-cream transition-colors hover:bg-maroon"
            >
              Contact Support
            </Link>
            <Link
              href="/collections/all"
              className="rounded-full border border-line bg-white px-5 py-2.5 text-xs font-medium text-ink transition-colors hover:border-maroon hover:text-maroon"
            >
              Browse Catalog
            </Link>
          </div>
        </article>
      </div>
    </main>
  );
}
