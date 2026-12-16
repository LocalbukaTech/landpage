import type { Metadata } from 'next';
import { LandingNavbar } from '@/components/layout/landing-navbar';
import { FooterMew } from '@/components/layout/footermew';
import HeroCarousel from './_components/HeroCarousel';
import IntroSection from './_components/IntroSection';
import AboutSection from './_components/AboutSection';
import FeatureImage from './_components/FeatureImage';
import MissionVision from './_components/MissionVision';
import CoreValues from './_components/CoreValues';
import GetStarted from './_components/GetStarted';

export const metadata: Metadata = {
  title: 'About Us | LocalBuka',
  description:
    'LocalBuka is a community-driven platform that connects food lovers with the best local restaurants and hidden culinary gems across Africa.',
};

export default function AboutUsPage() {
  return (
    <main className='min-h-screen w-full bg-white'>
      <LandingNavbar />
      <HeroCarousel />
      <IntroSection />
      <AboutSection />
      <FeatureImage />
      <MissionVision />
      <CoreValues />
      <GetStarted />
      <FooterMew />
    </main>
  );
}
