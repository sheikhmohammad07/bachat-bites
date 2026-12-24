import { DealsSection } from "@/components/home/deals-section";
import { Faq } from "@/components/home/faq";
import { FinalCta } from "@/components/home/final-cta";
import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { ImpactSection } from "@/components/home/impact-section";
import { RestaurantsSection } from "@/components/home/restaurants-section";
import { Testimonials } from "@/components/home/testimonials";
import { Ticker } from "@/components/home/ticker";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Ticker />
      <DealsSection />
      <HowItWorks />
      <RestaurantsSection />
      <ImpactSection />
      <Testimonials />
      <Faq />
      <FinalCta />
    </>
  );
}
