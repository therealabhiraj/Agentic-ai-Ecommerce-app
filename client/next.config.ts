import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  
  async rewrites(){
    return [
      {
        source: "/api/:path*",
        destination:"http://localhost:8000/api/:path*"
      },
      {
        source: "/payments/:path*",
        destination:"http://localhost:8000/payments/:path*"
      }
    ]

  },
  experimental: {
    proxyTimeout: 3600000, // 3600 seconds (in milliseconds)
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
};

export default nextConfig;
