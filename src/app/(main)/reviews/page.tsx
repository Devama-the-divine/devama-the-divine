import ReviewsWall from "@/components/reviews/reviews-wall";

export const metadata = { title: "Reviews — Devama The Divine" };

export default function ReviewsPage() {
  return (
    <main className="min-h-screen bg-cream">
      <div className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6 sm:pt-14 lg:px-8">
        <ReviewsWall />
      </div>
    </main>
  );
}
