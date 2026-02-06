import {
  HeroLifestyle,
  QuotesSlider,
  ScrollHighlightSection,
  AthleteCultureSection,
  MotionBanner,
  SoftCTA,
} from '@/components/athletecult/home';

export const revalidate = 60;

export default function HomePage() {
  return (
    <main className="min-h-screen bg-white">
      <HeroLifestyle />
      <QuotesSlider />
      <ScrollHighlightSection />
      <AthleteCultureSection />
      <MotionBanner />
      <SoftCTA />
    </main>
  );
}
