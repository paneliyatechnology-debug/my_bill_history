import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js';

/** @type {(phase: string) => import('next').NextConfig} */
export default function (phase) {
  const isDev = phase === PHASE_DEVELOPMENT_SERVER;

  return {
    reactStrictMode: true,
    devIndicators: false,
    compress: true,
    poweredByHeader: false,
    distDir: isDev ? '.next-dev' : '.next',
    images: {
      formats: ['image/avif', 'image/webp'],
    },
    allowedDevOrigins: [
      '192.168.*.*',
      '10.*.*.*',
      '172.16.*.*',
      '172.17.*.*',
      '172.18.*.*',
      '172.19.*.*',
      '172.2*.*.*',
      '172.3*.*.*',
      'localhost',
      '127.0.0.1',
      '*.local',
    ],
    async rewrites() {
      // Browser calls use same-origin /api/v1. Only an absolute backend URL can be the proxy target.
      const absoluteApi = (url) => (url && /^https?:\/\//i.test(url) ? url : "");
      const rawTarget =
        absoluteApi(process.env.API_INTERNAL_URL) ||
        absoluteApi(process.env.NEXT_PUBLIC_API_URL) ||
        'http://localhost:4000/api/v1';

      // Normalize target so it ends with /:path*
      const baseClean = rawTarget.replace(/\/+$/, '').replace(/\/api\/v1$/, '');
      const destination = `${baseClean}/api/v1/:path*`;

      return [
        {
          source: '/api/v1/:path*',
          destination,
        },
        {
          source: '/app/home/items/:path*',
          destination: '/masters/items/:path*',
        },
        {
          source: '/app/home/items',
          destination: '/masters/items',
        },
        {
          source: '/items/:path*',
          destination: '/masters/items/:path*',
        },
        {
          source: '/items',
          destination: '/masters/items',
        },
        {
          source: '/sales/sales-returns/:path*',
          destination: '/sales/returns/:path*',
        },
        {
          source: '/purchases/purchase-returns/:path*',
          destination: '/purchases/returns/:path*',
        },
      ];
    },
    async redirects() {
      return [
        {
          source: '/Myownbillbook',
          destination: '/',
          permanent: true,
        },
        {
          source: '/small-business-accounting',
          destination: '/small-business-accounting-software',
          permanent: true,
        },
      ];
    },
    async headers() {
      const noIndexHeaders = [
        { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
      ];
      const privatePaths = [
        '/login',
        '/dashboard',
        '/settings/:path*',
        '/sales/:path*',
        '/purchases/:path*',
        '/accounting/:path*',
        '/inventory/:path*',
        '/masters/:path*',
        '/gst/:path*',
        '/reports/:path*',
        '/finance/:path*',
        '/app/:path*',
        '/home/:path*',
        '/payroll',
        '/pos',
        '/expenses/:path*',
        '/cash-bank',
        '/online-orders',
        '/manufacturing/:path*',
        '/vouchers/:path*',
        '/sms-marketing',
        '/activity-logs',
        '/data-import',
        '/copy-code',
        '/pricing-settings',
        '/portal/:path*',
        '/e-invoices/:path*',
        '/api/:path*',
        '/Billing_API_Collection.json',
        '/MyBill_History_Complete_API_Collection.json',
      ];
      return [
        ...privatePaths.map((source) => ({ source, headers: noIndexHeaders })),
        {
          source: '/images/home/:path*',
          headers: [
            {
              key: 'Cache-Control',
              value: 'public, max-age=86400, stale-while-revalidate=604800',
            },
          ],
        },
        {
          source: '/landing/:path*',
          headers: [
            {
              key: 'Cache-Control',
              value: 'public, max-age=31536000, immutable',
            },
          ],
        },
        {
          source: '/themes/:path*',
          headers: [
            {
              key: 'Cache-Control',
              value: 'public, max-age=31536000, immutable',
            },
          ],
        },
        ...[
          '/logo.png',
          '/logo-full.png',
          '/logo-icon.png',
          '/icon-192.png',
          '/icon-512.png',
          '/rojmek-mark.svg',
          '/banner-cashflo.png',
          '/banner-inventory.png',
          '/banner-upgrade.png',
          '/favicon.ico',
        ].map((source) => ({
          source,
          headers: [
            {
              key: 'Cache-Control',
              value: 'public, max-age=86400, stale-while-revalidate=604800',
            },
          ],
        })),
      ];
    },
  };
}

