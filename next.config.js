/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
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
        hostname: "lh3.googleusercontent.com", // Google OAuth avatars
      },
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com", // (Optional: GitHub avatars)
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com", // Unsplash images
      },
      {
        protocol: "https",
        hostname: "fitnesshub-uploads.s3.us-west-2.amazonaws.com", // S3 uploaded images
      },
    ],
  },
};

module.exports = nextConfig;
