import Hero from "@/components/home/Hero";
import SportsSection from "@/components/home/SportsSection";
import FeaturedTurfs from "@/components/home/FeaturedTurfs";
import HowItWorks from "@/components/home/HowItWorks";
import Features from "@/components/home/Features";
import OwnerCta from "@/components/home/OwnerCta";
import FinalCta from "@/components/home/FinalCta";

// Home page: 7 sections. Only FeaturedTurfs loads data; everything else is static HTML.
export default function Home() {
  return (
    <>
      <Hero />
      <SportsSection />
      <FeaturedTurfs />
      <HowItWorks />
      <Features />
      <OwnerCta />
      <FinalCta />
    </>
  );
}
