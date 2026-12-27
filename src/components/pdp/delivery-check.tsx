"use client";

import { useState } from "react";

export default function DeliveryCheck() {
  const [pin, setPin] = useState("");
  const [checked, setChecked] = useState(false);
  const [error, setError] = useState(false);

  return (
    <div className="mt-4 rounded-2xl border border-line bg-cream-card p-3.5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <label
          htmlFor="pincode"
          className="shrink-0 text-[11px] font-semibold text-ink sm:mr-1"
        >
          Delivery
        </label>
        <div className="flex flex-1 items-center gap-2">
          <input
            id="pincode"
            inputMode="numeric"
            placeholder="6-digit pincode"
            value={pin}
            onChange={(e) => {
              setPin(e.target.value.replace(/\D/g, "").slice(0, 6));
              setError(false);
              setChecked(false);
            }}
            className={`min-w-0 flex-1 rounded-full border bg-white px-3.5 py-1.5 text-xs text-ink outline-none placeholder:text-clay/60 transition-colors focus:border-gold-deep ${
              error ? "border-terracotta" : "border-line"
            }`}
          />
          <button
            type="button"
            onClick={() => {
              if (pin.length === 6) setChecked(true);
              else setError(true);
            }}
            className="shrink-0 rounded-full border border-ink/20 bg-cream px-4 py-1.5 text-xs font-medium text-ink transition-colors hover:border-maroon hover:bg-maroon hover:text-cream"
          >
            Check
          </button>
        </div>
      </div>
      {(error || checked) && (
        <p
          className={`mt-1.5 text-[10px] leading-snug ${
            error ? "text-terracotta" : "text-clay"
          }`}
        >
          {error
            ? "Please enter a valid 6-digit pincode."
            : "Pincode noted — shipping fee & timeline confirmed at checkout."}
        </p>
      )}
    </div>
  );
}
