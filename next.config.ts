import type { NextConfig } from "next";

const appBasePath = process.env.NEXT_PUBLIC_APP_BASE_PATH || "/rrb";

const nextConfig: NextConfig = {
  basePath: appBasePath,
  assetPrefix: appBasePath,
  images: {
    path: `${appBasePath}/_next/image`,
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