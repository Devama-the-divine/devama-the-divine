import { inr } from "@/lib/format";

function shortTitle(title: string): string {
  return title.split("–")[0].split("-")[0].trim();
}

function typeLabel(category: string, title: string): string {
  const hay = `${category} ${title}`.toUpperCase();
  if (hay.includes("RUDRAKSHA") || hay.includes("MUKHI")) return "Rudraksha";
  if (hay.includes("KARUNGALI") || hay.includes("EBONY")) return "Karungali";
  if (hay.includes("POTL") || hay.includes("POTALI")) return "Energised Potali";
  if (hay.includes("BRACELET")) return "Bracelets";
  return "Sacred Piece";
}

export default function ProductLabel({
  title,
  category,
  price,
}: {
  title: string;
  category: string;
  price: number;
}) {
  return (
    <div className="relative z-10 w-full border-t border-line/80 pt-3">
      {/* NAME row matching editorial label typography */}
      <div className="flex items-baseline gap-2">
        <span className="shrink-0 text-[9px] font-medium uppercase tracking-[0.14em] text-clay">
          Name
        </span>
        <p className="truncate font-sans text-[15px] font-semibold leading-tight tracking-[-0.02em] text-ink">
          {shortTitle(title)}
        </p>
      </div>

      {/* TYPE & PRICE split row (no barcode) */}
      <div className="mt-2 flex items-end justify-between gap-3">
        <div className="flex min-w-0 items-baseline gap-2">
          <span className="shrink-0 text-[9px] font-medium uppercase tracking-[0.14em] text-clay">
            Type
          </span>
          <p className="truncate font-sans text-xs font-medium text-ink/85">
            {typeLabel(category, title)}
          </p>
        </div>

        <div className="flex shrink-0 items-baseline gap-1.5">
          <span className="text-[9px] font-medium uppercase tracking-[0.14em] text-clay">
            Price
          </span>
          <p className="font-sans text-sm font-semibold tracking-tight text-ink">
            {inr(price)}
          </p>
        </div>
      </div>
    </div>
  );
}
