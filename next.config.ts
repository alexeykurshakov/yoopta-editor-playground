import type { NextConfig } from 'next';

// Mounted at /editor in production behind nginx (see deploy/nginx/).
// Toggle by setting BASE_PATH="" for local dev or root-domain hosting.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

const nextConfig: NextConfig = {
  basePath,
  assetPrefix: basePath || undefined,
  // Surface basePath to client code (e.g. asset URLs in the gallery)
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

export default nextConfig;
