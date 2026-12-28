import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { CopyAddress } from '@/components/copy-address'
import { JsonLd } from '@/components/json-ld'
import { About, Abilities } from '@/components/project/about'
import { Actions } from '@/components/project/actions'
import { Breadcrumb } from '@/components/project/breadcrumb'
import { Closing } from '@/components/project/closing'
import { forComputer } from '@/components/project/facts'
import { Hero } from '@/components/project/hero'
import styles from '@/components/project/project.module.css'
import { Related } from '@/components/project/related'
import { Screens } from '@/components/project/screens'
import { StickyCta } from '@/components/project/sticky-cta'
import { buttonVariants } from '@/components/ui/button'
import { siteRequestMailto } from '@/lib/contact'
import { paths } from '@/lib/paths'
import { getProject, projects, relatedTo } from '@/lib/projects'
import { pageMeta, projectGraph, projectTitle } from '@/lib/seo'
import { waysIn } from '@/lib/ways-in'

export const dynamicParams = false

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({
  params,
}: PageProps<'/proekti/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const p = getProject(slug)
  if (!p) return {}
  return pageMeta({
    path: paths.project(p.slug),
    title: projectTitle(p),
    description: p.description,
    noindex: p.seo?.noindex,
    // proekti/[slug]/opengraph-image.tsx: the project's own share image.
    ownImage: true,
  })
}

// One project. Work of mine: the decision on the first screen, what it is for,
// more screens, three more projects, and the action again. Work for a client
// tells its История in the same places, and the last word is "Искам сайт".
export default async function ProjectPage({
  params,
}: PageProps<'/proekti/[slug]'>) {
  const { slug } = await params
  const p = getProject(slug)
  if (!p) notFound()

  // The bar at the bottom of a phone asks what the page's last word asks.
  const forClient = p.owner === 'client'

  return (
    <main id="main" className="overflow-x-clip">
      <JsonLd data={projectGraph(p)} />

      <div className="shell">
        <Breadcrumb project={p} />
        <Hero project={p} />
      </div>
      <About project={p} />
      <div className="shell">
        <Screens project={p} />
        <Abilities project={p} />
        <Related projects={relatedTo(p)} />
        <Closing project={p} />
      </div>

      {(forClient || waysIn(p).length > 0) && (
        <StickyCta>
          <p className={styles.stickyTitle}>
            <span className={styles.stickyPhrase}>онова за</span>{' '}
            <span className={styles.stickyNoun}>
              {forClient ? 'теб' : p.za}
            </span>
            {forComputer(p) && (
              <span className={styles.stickyPhrase}>{forComputer(p)}</span>
            )}
          </p>
          {forClient ? (
            <>
              <a href={siteRequestMailto} className={buttonVariants()}>
                Искам сайт
              </a>
              <CopyAddress inBar />
            </>
          ) : (
            <Actions project={p} single />
          )}
        </StickyCta>
      )}
    </main>
  )
}
