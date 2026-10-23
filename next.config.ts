import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    remotePatterns: [
      // Add remote image hosts as needed (e.g., Cloudinary, Supabase Storage)
      // { protocol: "https", hostname: "your-bucket.supabase.co" },
    ],
  },
};

export default nextConfig;
