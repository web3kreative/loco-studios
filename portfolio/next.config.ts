import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // the new home page was previewed at /v2; keep those links working
  redirects: async () => [
    { source: "/v2", destination: "/", permanent: false },
    { source: "/v2/work/:slug", destination: "/work/:slug", permanent: false },
  ],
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
};

export default nextConfig;
