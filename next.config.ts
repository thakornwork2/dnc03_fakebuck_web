import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Profile pictures from Cloudinary (the API's upload endpoints), shown
    // with next/image. Only delivery URLs of uploaded images, no query string.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/*/image/upload/**",
        search: "",
      },
    ],
  },
  experimental: {
    serverActions: {
      // Profile/cover uploads go through a Server Action. The API allows 5 MB;
      // the extra room is for multipart overhead (default limit is 1 MB).
      bodySizeLimit: "6mb",
    },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
