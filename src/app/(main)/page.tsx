import Hero from "@/components/hero";
import TopTen from "@/components/top-ten";
import FeaturedReleases from "@/components/featured-releases";
import CraftFeature from "@/components/craft-feature";
import BrowseCategories from "@/components/browse-categories";
import ClassicStyles from "@/components/classic-styles";
import InTheWild from "@/components/in-the-wild";
import CommunityBanner from "@/components/community-banner";
import SelectedCollections from "@/components/selected-collections";
import Testimonials from "@/components/testimonials";
import FaqSection from "@/components/faq-section";

import { getCollections, getFaqs, getProducts, getReviews, getSectionImages } from "@/lib/shopify";

export default async function Home() {
  const [products, collections, reviews, faqs, sectionImages] = await Promise.all([
    getProducts("edit"),
    getCollections(),
    getReviews(),
    getFaqs(),
    getSectionImages(),
  ]);

  return (
    <main className="overflow-x-clip">
      <Hero initialImage={sectionImages.hero} />
      <TopTen products={products} />
      <FeaturedReleases products={products} />
      <CraftFeature image="/craft-ganesha-yantra.jpg" />
      <BrowseCategories collections={collections} />
      <ClassicStyles products={products} lifestyleImage={sectionImages.everyday} />
      <InTheWild collections={collections} />
      <div className="relative">
        <CommunityBanner image={sectionImages.hero} />
        <SelectedCollections collections={collections} products={products} />
      </div>
      <Testimonials reviews={reviews} />
      <FaqSection faqs={faqs} />
    </main>
  );
}
