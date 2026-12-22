import type { Metadata } from 'next'

import { AkauntPanel } from '@/components/akaunt/akaunt-panel'
import type { PanelProject } from '@/components/akaunt/types'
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
  hue: p.hue,
  origin: akauntOrigin(p),
  download: p.akaunt.download && `${akauntOrigin(p)}${p.akaunt.download}`,
  notInDownload: p.akaunt.notInDownload,
  deletes: p.akaunt.deletes,
}))

// The page is static: the heading is in the HTML, and everything about the
// person loads in the browser once Clerk does (#13, #46).
export default function AkauntPage() {
  return (
    <main id="main" className="shell pt-[clamp(2rem,5vw,3.5rem)] pb-24">
      <h1 className="font-display text-[clamp(2.125rem,4.5vw,3.25rem)] leading-none font-extrabold">
        Акаунт
      </h1>
      <LegalNotices changes={materialChanges} />
      <AkauntPanel projects={projects} />
    </main>
  )
}
