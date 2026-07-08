import {
  HeroCinematic,
  QuotesSlider,
  ScrollHighlightSection,
  AthleteCultureSection,
  MotionBanner,
  SoftCTA,
} from '@/components/athletecult/home';

export const revalidate = 60;

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://athletecult.com';

// Organization + WebSite schema. The Sitelinks Search Box (potentialAction)
// can earn the homepage a Google search box directly in the SERP.
const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'AthleteCult',
  url: BASE_URL,
  logo: `${BASE_URL}/icon.svg`,
  description: "India's home for endurance events — marathons, cycling races, triathlons, training plans, and running clubs.",
  sameAs: [
    'https://www.instagram.com/athletecult',
    'https://twitter.com/athletecult',
  ],
};

const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'AthleteCult',
  url: BASE_URL,
  potentialAction: {
    '@type': 'SearchAction',
    target: {
      '@type': 'EntryPoint',
      urlTemplate: `${BASE_URL}/events?q={search_term_string}`,
    },
    'query-input': 'required name=search_term_string',
  },
};

export default function HomePage() {
  return (
    <main className="min-h-screen bg-charcoal">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />

      <HeroCinematic />
      <QuotesSlider />
      <ScrollHighlightSection />
      <AthleteCultureSection />
      <MotionBanner />
      <SoftCTA />
    </main>
  );
}
