import Navbar from "./_components/Navbar";
import HeroCarousel from "./_components/HeroCarousel";
import IntroSection from "./_components/IntroSection";
import AboutSection from "./_components/AboutSection";
import FeatureImage from "./_components/FeatureImage";
import MissionVision from "./_components/MissionVision";
import CoreValues from "./_components/CoreValues";
import GetStarted from "./_components/GetStarted";
import FooterCTA from "./_components/FooterCTA";

export default function AboutUsPage() {
  return (
    <main className="min-h-screen w-full bg-white">
      <Navbar />
      <HeroCarousel />
      <IntroSection />
      <AboutSection />
      <FeatureImage />
      <MissionVision />
      <CoreValues />
      <GetStarted />
      <FooterCTA />
    </main>
  );
}