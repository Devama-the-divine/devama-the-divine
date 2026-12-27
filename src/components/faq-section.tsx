"use client";

import { useState } from "react";
import type { FaqItem } from "@/lib/types";

export default function FaqSection({ faqs }: { faqs: FaqItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section id="faq" className="w-full bg-sand py-16 text-ink sm:py-24">
      <div className="mx-auto grid max-w-[1600px] grid-cols-1 gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        {/* Left Title Column */}
        <div className="lg:col-span-4">
          <h2 className="font-sans text-3xl font-normal leading-[1.08] tracking-[-0.03em] text-ink sm:text-4xl">
            Frequently Asked
            <br />
            Questions
          </h2>
        </div>

        {/* Right Stacked Horizontal Ivory Accordion Bars */}
        <div className="space-y-2.5 lg:col-span-8">
          {faqs.map((faq, i) => {
            const isOpen = openIndex === i;
            return (
              <div
                key={faq.question}
                className="overflow-hidden rounded-md border border-line/80 bg-cream-card transition-colors hover:bg-white"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-[18px]"
                >
                  <span className="text-[13px] font-medium text-ink sm:text-sm">
                    {faq.question}
                  </span>
                  <svg
                    viewBox="0 0 12 12"
                    fill="currentColor"
                    className={`h-2.5 w-2.5 shrink-0 text-ink/70 transition-transform duration-300 ${
                      isOpen ? "rotate-180 text-maroon" : ""
                    }`}
                    aria-hidden="true"
                  >
                    <path d="M6 8.5L1.5 3.5h9L6 8.5z" />
                  </svg>
                </button>
                <div
                  className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                    isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="border-t border-line/60 px-5 py-4 text-[13px] font-light leading-relaxed text-clay sm:px-6">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
