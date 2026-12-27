"use client";

import { useCart } from "@/components/cart-provider";

export default function CartSubtitle() {
  const { ready, count } = useCart();

  return (
    <p className="mt-3 max-w-lg text-sm font-light text-clay">
      {!ready
        ? "Review your selected sacred pieces before checkout."
        : count === 0
        ? "Your basket is currently empty — explore our certified collection below."
        : `Review your pieces before checkout. Your basket contains ${count} ${count === 1 ? "item" : "items"}.`}
    </p>
  );
}
