export default function CategoryBadge({
  category,
  title = "",
}: {
  category: string;
  title?: string;
}) {
  const hay = `${category} ${title}`.toUpperCase();

  if (hay.includes("RUDRAKSHA") || hay.includes("MUKHI")) {
    return (
      <span
        aria-hidden="true"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-maroon text-cream shadow-2xs"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className="h-[18px] w-[18px]">
          <circle cx="12" cy="12" r="7.5" />
          <path d="M12 4.5v15" />
          <path d="M7.5 6.8c2.2 2.8 2.2 7.6 0 10.4" />
          <path d="M16.5 6.8c-2.2 2.8-2.2 7.6 0 10.4" />
        </svg>
      </span>
    );
  }

  if (hay.includes("KARUNGALI") || hay.includes("EBONY")) {
    return (
      <span
        aria-hidden="true"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-coal text-gold shadow-2xs"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className="h-[18px] w-[18px]">
          <path d="M12 3l2.1 6.4L20.5 12l-6.4 2.6L12 21l-2.1-6.4L3.5 12l6.4-2.6L12 3z" />
        </svg>
      </span>
    );
  }

  if (hay.includes("BRACELET")) {
    return (
      <span
        aria-hidden="true"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-white text-ink shadow-2xs"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className="h-[18px] w-[18px]">
          <circle cx="12" cy="12" r="7.5" />
          <circle cx="12" cy="4.5" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="19.5" cy="12" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="12" cy="19.5" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="4.5" cy="12" r="1.4" fill="currentColor" stroke="none" />
        </svg>
      </span>
    );
  }

  // Potali / Sacred Essentials — refined warm sand tile with crisp diamond-lotus SVG
  return (
    <span
      aria-hidden="true"
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gold/40 bg-sand text-maroon shadow-2xs"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className="h-[18px] w-[18px]">
        <path d="M12 3.5l7.5 8.5-7.5 8.5L4.5 12 12 3.5z" />
        <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
      </svg>
    </span>
  );
}
