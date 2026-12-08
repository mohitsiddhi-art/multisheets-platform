import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: '/downloads/:file*.csv',
        headers: [
          {
            key: 'Content-Type',
            value: 'text/csv; charset=utf-8',
          },
          {
            key: 'Cache-Control',
            value: 'public, max-age=3600, s-maxage=86400',
          },
        ],
      },
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "base-uri 'self'",
              "object-src 'none'",
              "frame-src 'none'",
              "frame-ancestors 'none'",
              "form-action 'self'",
              // Next.js runtime injects inline bootstrap scripts; JSON-LD blocks are also
              // inlined in the App Router, so 'unsafe-inline' is required here.
              "script-src 'self' 'unsafe-inline'",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "font-src 'self' https://fonts.gstatic.com data:",
              "img-src 'self' data: blob: https:",
              "connect-src 'self'",
              "manifest-src 'self'",
              "upgrade-insecure-requests",
            ].join('; '),
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: '/privacy',
        destination: '/privacy-policy',
        permanent: true,
      },
      {
        source: '/terms-of-service',
        destination: '/terms',
        permanent: true,
      },
      {
        source: '/contact-us',
        destination: '/contact',
        permanent: true,
      },
      {
        source: '/pincodes',
        destination: '/pincode',
        permanent: true,
      },
      {
        source: '/ifscs',
        destination: '/ifsc',
        permanent: true,
      },
      {
        source: '/holidays',
        destination: '/#holidays',
        permanent: true,
      },
      {
        source: '/calculator',
        destination: '/#tools',
        permanent: true,
      },
      {
        source: '/tools/validator',
        destination: '/#tools',
        permanent: true,
      },
      {
        source: '/quiz',
        destination: '/#quiz',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
