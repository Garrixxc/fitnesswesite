/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.app.goo.gl",
      },
      {
        protocol: "https",
        hostname: "*.supabase.co", // Supabase storage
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
    ],
  },
};

module.exports = nextConfig;
