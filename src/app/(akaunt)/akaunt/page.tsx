import type { Metadata } from 'next'

import { AkauntPanel } from '@/components/akaunt/akaunt-panel'
import type { PanelProject } from '@/components/akaunt/types'
import { Silhouette } from '@/components/board/silhouette'
import { LegalNotices } from '@/components/legal/legal-notices'
import { akauntOrigin, akauntProjects } from '@/lib/akaunt'
import { materialChanges } from '@/lib/legal'
import { paths } from '@/lib/paths'
import { pageMeta } from '@/lib/seo'

export const metadata: Metadata = pageMeta({
  path: paths.akaunt(),
  title: 'Акаунт',
  description: 'Името ти, начините за Вход, проектите и Изход.',
  noindex: true,
})

// Only what the panel shows crosses into the client bundle, not the whole
// project registry.
const projects: PanelProject[] = akauntProjects.map((p) => ({
  slug: p.slug,
  za: p.za,
  shape: <Silhouette name={p.silhouette} />,
  origin: akauntOrigin(p),
  download: p.akaunt.download && `${akauntOrigin(p)}${p.akaunt.download}`,
  notInDownload: p.akaunt.notInDownload,
  deletes: p.akaunt.deletes,
  keepsCopy: p.akaunt.keepsCopy,
  staysInBrowser: p.akaunt.staysInBrowser,
}))

// The page is static: the heading is in the HTML, and everything about the
// person loads in the browser once Clerk does (#13, #46).
export default function AkauntPage() {
  return (
    <main id="main" data-flush="">
      <div className="shell pt-[clamp(1.25rem,4vw,3rem)] pb-[clamp(1.25rem,3vw,2.25rem)]">
        <h1 className="font-display -ml-[0.02em] text-[clamp(2.25rem,1rem+5vw,5.25rem)] leading-none font-extrabold">
          Акаунт
        </h1>
        <div className="grid gap-x-6 lg:grid-cols-2 lg:items-start">
          <LegalNotices changes={materialChanges} />
        </div>
      </div>
      <AkauntPanel projects={projects} />
    </main>
  )
}
