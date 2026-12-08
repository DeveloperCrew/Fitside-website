import type { NextConfig } from 'next';

const backend = process.env.BACKEND_URL || process.env.VITE_BACKEND_URL;

const nextConfig: NextConfig = {
  reactStrictMode: true,
  outputFileTracingRoot: __dirname,
  env: {
    NEXT_PUBLIC_HAS_SHOP_API: backend || process.env.NEXT_PUBLIC_API_URL ? 'true' : 'false',
  },

  async rewrites() {
    // Filesystem routes (including checkout) take priority over the optional shop API.
    return { afterFiles: backend ? [{ source: '/api/:path*', destination: `${backend.replace(/\/$/, '')}/api/:path*` }] : [] };
  },

  // replaces vercel.json / public/_headers
  async headers() {
    return [
      {
        source: '/assets/images/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
};

export default nextConfig;
