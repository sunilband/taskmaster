import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Partial prerendering: static shell first, per-user data streams in.
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;
