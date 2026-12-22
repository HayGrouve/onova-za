import type { NextConfig } from 'next'
import { PHASE_PRODUCTION_SERVER } from 'next/constants'

// `onovaza.com/<name>` to `https://<name>.onovaza.com`, path and query kept.
const subdomainRedirects = (names: string[]) =>
  names.flatMap((name) => [
    {
      source: `/${name}`,
      destination: `https://${name}.onovaza.com`,
      permanent: true,
    },
    {
      source: `/${name}/:path*`,
      destination: `https://${name}.onovaza.com/:path*`,
      permanent: true,
    },
  ])

// Projects that moved to `<name>.onovaza.com` (ADR 0001). `onovaza.com/<name>`
// still works: it 308s there with the path and query kept (#29). Each
// project's cutover adds its name; tests/akaunt-projects.test.ts checks the
// list matches the projects marked with `akaunt`.
const moved: string[] = ['smetkata', 'klientite', 'kuhnyata', 'kafeto']

export const movedRedirects = subdomainRedirects(moved)

// Projects on their own subdomain that do not use the Акаунт. They are not
// in `moved`, but `onovaza.com/<name>` 308s to them the same way.
// tests/hosted-projects.test.ts checks the list matches every project whose
// live address is a subdomain and that carries no `akaunt` mark.
export const hostedElsewhere: string[] = ['imotite', 'kampinga']

export const hostedRedirects = subdomainRedirects(hostedElsewhere)

// Project pages whose slug changed: old slug to new. `/proekti/[slug]` only
// builds today's slugs (`dynamicParams = false`), so the old address 308s to
// the new page, with the rest of the path (its OG image) and the query kept.
// tests/content.test.ts checks every new slug is a project and no old one is.
export const renamedSlugs: Record<string, string> = {
  chef: 'onova-za-kuhnyata',
  'dial-in': 'onova-za-kafeto',
}

export const renamedRedirects = Object.entries(renamedSlugs).flatMap(
  ([from, to]) => [
    {
      source: `/proekti/${from}`,
      destination: `/proekti/${to}`,
      permanent: true,
    },
    {
      source: `/proekti/${from}/:path*`,
      destination: `/proekti/${to}/:path*`,
      permanent: true,
    },
  ],
)

// Vercel's own address for production 308s to the domain, path and query
// kept: Вход only works on onovaza.com. Next matches the whole host, so
// previews (`onova-za-<something>.vercel.app`) stay where they are. It comes
// last: an app's or a renamed page's address goes by its own rule first.
export const productionHostRedirect = {
  source: '/:path*',
  has: [{ type: 'host' as const, value: 'onova-za\\.vercel\\.app' }],
  destination: 'https://onovaza.com/:path*',
  permanent: true,
}

// One Content Security Policy for every route. Pages stay static, so there
// is no nonce: Next's inline scripts need 'unsafe-inline'. The Clerk sources
// are on every page, not only /vhod and /akaunt, because the nav reaches
// those two with a client-side navigation that keeps the first page's
// policy. Pages outside the (akaunt) group still load no Clerk code (the
// smoke spec checks that); the policy only allows it.
//
// Clerk (clerk.com/docs/guides/secure/best-practices/csp-headers): the
// Frontend API of production and of the dev instance the e2e specs use,
// Cloudflare Turnstile, the fraud checks on *.protect.clerk.com (on other
// ports, hence `:*`), avatars on img.clerk.com, and the dev instance's
// telemetry. Vercel Web Analytics loads and reports on this origin
// (/_vercel/...), so 'self' covers it.
const clerk = {
  api: ['https://clerk.onovaza.com', 'https://*.clerk.accounts.dev'],
  challenges: 'https://challenges.cloudflare.com',
  protect: 'https://*.protect.clerk.com',
  images: 'https://img.clerk.com',
  telemetry: ['https://clerk-telemetry.com', 'https://*.clerk-telemetry.com'],
}

// The Vercel Toolbar (comments) on preview deployments only
// (vercel.com/docs/vercel-toolbar/managing-toolbar).
const preview = process.env.VERCEL_ENV === 'preview'
const toolbar = (...sources: string[]) => (preview ? sources : [])

// `next dev` needs eval for React's debugging stacks; production does not.
const dev = process.env.NODE_ENV === 'development'

const csp: Record<string, string[]> = {
  'default-src': ["'self'"],
  'script-src': [
    "'self'",
    "'unsafe-inline'",
    ...(dev ? ["'unsafe-eval'"] : []),
    ...clerk.api,
    clerk.challenges,
    clerk.protect,
    ...toolbar('https://vercel.live'),
  ],
  'style-src': ["'self'", "'unsafe-inline'", ...toolbar('https://vercel.live')],
  'img-src': [
    "'self'",
    'data:',
    'blob:',
    clerk.images,
    ...toolbar('https://vercel.live', 'https://vercel.com'),
  ],
  'font-src': [
    "'self'",
    ...toolbar('https://vercel.live', 'https://assets.vercel.com'),
  ],
  'connect-src': [
    "'self'",
    ...clerk.api,
    `${clerk.protect}:*`,
    ...clerk.telemetry,
    ...toolbar('https://vercel.live', 'wss://ws-us3.pusher.com'),
  ],
  'frame-src': [
    "'self'",
    clerk.challenges,
    clerk.protect,
    ...toolbar('https://vercel.live'),
  ],
  'worker-src': ["'self'", 'blob:'],
  'manifest-src': ["'self'"],
  'object-src': ["'none'"],
  'base-uri': ["'self'"],
  'form-action': ["'self'"],
  'frame-ancestors': ["'none'"],
}

export const contentSecurityPolicy = Object.entries(csp)
  .map(([directive, sources]) => `${directive} ${sources.join(' ')}`)
  .join('; ')

// e2e/headers.spec.ts checks these on a page, on Вход and on a static file.
export const securityHeaders = [
  { key: 'Content-Security-Policy', value: contentSecurityPolicy },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: [
      'accelerometer=()',
      'browsing-topics=()',
      'camera=()',
      'display-capture=()',
      'geolocation=()',
      'gyroscope=()',
      'magnetometer=()',
      'microphone=()',
      'midi=()',
      'payment=()',
      'usb=()',
    ].join(', '),
  },
  // Every web-facing subdomain of onovaza.com answers on HTTPS (checked
  // 2026-12-14), so includeSubDomains is safe. Preload is allowed, not
  // submitted to hstspreload.org.
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload',
  },
]

const nextConfig: NextConfig = {
  typedRoutes: true,
  // Screenshots are resized before the build and served as static files
  // (scripts/screenshots.mjs). This turns `/_next/image` off, so nothing can
  // spend Vercel's quota or fail when it is gone.
  images: { unoptimized: true },
  experimental: {
    optimizePackageImports: ['@phosphor-icons/react'],
  },
  redirects: async () => [
    ...renamedRedirects,
    ...movedRedirects,
    ...hostedRedirects,
    productionHostRedirect,
  ],
  headers: async () => [
    { source: '/:path*', headers: securityHeaders },
    // Named by their content, so a new picture is always a new address.
    {
      source: '/screenshots/:file*',
      headers: [
        {
          key: 'Cache-Control',
          value: 'public, max-age=31536000, immutable',
        },
      ],
    },
  ],
}

// Before anything else, make the screenshots the pages import. The phase is
// also "build" for `next typegen`, so a clean clone passes its type check.
export default async function config(phase: string) {
  if (phase !== PHASE_PRODUCTION_SERVER) {
    const { makeScreenshots } = await import('./scripts/screenshots.mjs')
    await makeScreenshots()
  }
  return nextConfig
}
