const path = require('path');

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Fix workspace-root mis-detection caused by a stray pnpm-lock.yaml
  // in a parent directory (/Users/gauravsalvi/pnpm-lock.yaml)
  output: undefined,
  outputFileTracingRoot: path.join(__dirname),
  // Fonts read from disk by the share-image route
  outputFileTracingIncludes: {
    '/api/og/league/[slug]': ['./src/assets/fonts/**'],
  },
  async redirects() {
    return [
      {
        // Short share link for the NPL. Temporary (307) so it can point at next season later.
        source:      '/npl',
        destination: '/events/box-cricket-auction-league-borivali-2027',
        permanent:   false,
      },
      {
        source:      '/training',
        destination: '/train?tab=plans',
        permanent:   true,  // 308
      },
      {
        source:      '/workouts',
        destination: '/train?tab=workouts',
        permanent:   true,  // 308
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.app.goo.gl",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "fitnesshub-uploads.s3.us-west-2.amazonaws.com",
      },
      // Scraped event image sources
      {
        protocol: "https",
        hostname: "**.procam.in",
      },
      {
        protocol: "https",
        hostname: "**.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "runizen.com",
      },
      {
        protocol: "https",
        hostname: "**.runizen.com",
      },
      {
        protocol: "https",
        hostname: "www.bookmymarathon.com",
      },
      {
        protocol: "https",
        hostname: "www.bsfindia.com",
      },
      {
        protocol: "https",
        hostname: "www.triathlonbharath.com",
      },
      {
        protocol: "https",
        hostname: "indiarunning.com",
      },
      {
        protocol: "https",
        hostname: "race-registration-cdn.indiarunning.com",
      },
      {
        protocol: "https",
        hostname: "**.tinglabs.in",
      },
    ],
  },
};

module.exports = nextConfig;
