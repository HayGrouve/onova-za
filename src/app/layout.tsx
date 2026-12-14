import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import type { Metadata, Viewport } from 'next'

import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { fontVariables } from '@/lib/fonts'
import { SITE_URL, site } from '@/lib/site'

import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${site.name}: малки приложения и сайтове от ${site.author.name}`,
    template: `%s | ${site.name}`,
  },
  description:
    'Всичко, което правя, на едно място: приложения за всекидневни дребни проблеми и сайтове за хора с малък бизнес.',
  applicationName: site.name,
  authors: [{ name: site.author.name, url: `${SITE_URL}/za-men` }],
  creator: site.author.name,
  openGraph: {
    type: 'website',
    locale: site.locale,
    siteName: site.name,
  },
  twitter: { card: 'summary_large_image' },
  formatDetection: { telephone: false },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f5f7f9' },
    { media: '(prefers-color-scheme: dark)', color: '#0d1013' },
  ],
}

// Vercel Web Analytics and Speed Insights: cookieless, and their scripts
// live on this origin under /_vercel, which only Vercel serves. Builds
// elsewhere (`pnpm start` in the e2e specs) leave them out instead of
// logging a 404 on every page. /poveritelnost tells you about them.
const onVercel = process.env.VERCEL === '1'

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="bg" className={fontVariables} suppressHydrationWarning>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="btn btn-primary fixed top-1.5 left-2 z-(--z-skip) -translate-y-24 focus:translate-y-0"
        >
          Към съдържанието
        </a>
        <SiteHeader />
        <div className="flex-1">{children}</div>
        <SiteFooter />
        {onVercel && (
          <>
            <Analytics />
            <SpeedInsights />
          </>
        )}
      </body>
    </html>
  )
}
