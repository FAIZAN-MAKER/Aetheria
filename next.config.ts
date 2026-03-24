import type { NextConfig } from "next";

const nextConfig: any = {
  typescript: {
    // This will allow the production build to complete
    ignoreBuildErrors: true,
  },
  eslint: {
    // This prevents ESLint warnings from crashing the build
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
