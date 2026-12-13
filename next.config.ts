import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // The login/setup screens live on "/" (no route of their own). Browsers that
  // remember or autocomplete these old URLs would otherwise land on a 404.
  redirects() {
    return [
      { source: "/login", destination: "/", permanent: false },
      { source: "/setup", destination: "/", permanent: false },
    ];
  },
  images: {
    unoptimized: true,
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
