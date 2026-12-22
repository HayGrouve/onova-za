import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'

import { AppDrawer } from '@/components/app-drawer/app-drawer'
import { Html, InLanguage } from '@/components/language'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { drawerGroups } from '@/lib/app-drawer'
import { fontVariables } from '@/lib/fonts'
import { projects } from '@/lib/projects'
import { SITE_URL, site } from '@/lib/site'

import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${site.name}: малки приложения и сайтове от ${site.author.name}`,
    template: `%s | ${site.name}`,
  },
  description:
    'Малки приложения за всеки ден и сайтове по поръчка от Цветомир Цеков. Всяко е за нещо конкретно.',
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
  appleWebApp: {
    capable: true,
    title: site.name,
    statusBarStyle: 'default',
  },
}

export const viewport: Viewport = {
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#1a69a4' },
    { media: '(prefers-color-scheme: dark)', color: '#113652' },
  ],
}

// Vercel Web Analytics: cookieless, and its script
// lives on this origin under /_vercel, which only Vercel serves. Builds
// elsewhere (`pnpm start` in the e2e specs) leave them out instead of
// logging a 404 on every page. /poveritelnost tells you about it.
const onVercel = process.env.VERCEL === '1'

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <Html className={fontVariables}>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="btn btn-primary fixed top-1.5 left-2 z-(--z-skip) -translate-y-24 focus:translate-y-0"
        >
          <InLanguage bg="Към съдържанието" en="Skip to content" />
        </a>
        <SiteHeader />
        <div className="flex-1">{children}</div>
        <SiteFooter />
        {/* Every project, one tap away: the tab at the bottom of the page
            and the drawer it pulls up. Installed on a phone, the hub starts
            in it. Its glass is a plate's, not the board's. In Bulgarian on
            the English page too, so it says so. */}
        <div data-plate="" lang="bg" className="contents">
          <AppDrawer groups={drawerGroups(projects)} />
        </div>
        {onVercel && <Analytics />}
      </body>
    </Html>
  )
}
