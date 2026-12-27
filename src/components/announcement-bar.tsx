import Link from "next/link";

export default function AnnouncementBar() {
  return (
    <div className="relative z-[60] h-8 bg-coal text-cream/90">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-center px-4 text-center text-[11px] font-medium tracking-[0.04em]">
        <Link
          href="/collections/all"
          className="truncate transition-colors hover:text-gold"
        >
          Free sacred gift on orders above ₹499 · Lab-certified &amp; energised
        </Link>
      </div>
    </div>
  );
}
