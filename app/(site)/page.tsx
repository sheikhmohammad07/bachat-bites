import { DealsSection } from "@/components/home/deals-section";
import { Faq } from "@/components/home/faq";
import { FinalCta } from "@/components/home/final-cta";
import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { ImpactSection } from "@/components/home/impact-section";
import { RestaurantsSection } from "@/components/home/restaurants-section";
import { Testimonials } from "@/components/home/testimonials";
import { Ticker } from "@/components/home/ticker";
import { getDeals } from "@/lib/server/deals";

export default async function HomePage() {
  const deals = await getDeals();

  return (
    <>
      <Hero />
      <Ticker />
      <DealsSection deals={deals} />
      <HowItWorks />
      <RestaurantsSection />
      <ImpactSection />
      <Testimonials />
      <Faq />
      <FinalCta />
    </>
  );
}
