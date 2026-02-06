import {
  HeroLifestyle,
  QuotesSlider,
  ScrollHighlightSection,
  ImageStrip,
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
      <ImageStrip />
      <AthleteCultureSection />
      <MotionBanner />
      <SoftCTA />
    </main>
  );
}
