import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Inline } from '@/components/inline'
import { JsonLd } from '@/components/json-ld'
import { Actions } from '@/components/project/actions'
import { Breadcrumb } from '@/components/project/breadcrumb'
import { Closing } from '@/components/project/closing'
import { projectActions } from '@/components/project/facts'
import { Hero } from '@/components/project/hero'
import styles from '@/components/project/project.module.css'
import { ShotFigure } from '@/components/project/shot'
import { StickyCta } from '@/components/project/sticky-cta'
import { ProjectCard } from '@/components/project-card/project-card'
import { accent } from '@/lib/accent'
import { domain } from '@/lib/domain'
import { paths } from '@/lib/paths'
import { getProject, projects, relatedTo } from '@/lib/projects'
import { pageMeta, projectGraph, projectTitle } from '@/lib/seo'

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

// One project: the decision on the first screen, then what it is for, more
// screens when there are any, three more projects, and the action again as
// the last word.
export default async function ProjectPage({
  params,
}: PageProps<'/proekti/[slug]'>) {
  const { slug } = await params
  const p = getProject(slug)
  if (!p) notFound()

  const related = relatedTo(p)
  const host = p.links.live && domain(p.links.live)

  return (
    <main id="main" className="shell" {...accent(p.hue)}>
      <JsonLd data={projectGraph(p)} />

      <Breadcrumb project={p} />
      <Hero project={p} />

      <section aria-labelledby="za-kakvo" className={styles.story}>
        <h2 id="za-kakvo" className={styles.heading}>
          {p.owner === 'own' ? 'За какво ти е' : 'За какво е'}
        </h2>
        <div className={styles.storyBody}>
          <p className={styles.about}>
            <Inline text={p.body.about} />
          </p>
          {p.screens.length > 0 && (
            <div
              className={styles.screens}
              data-phones={p.screens.filter((s) => s.frame === 'phone').length}
            >
              {p.screens.map((shot) => (
                <ShotFigure key={shot.alt} shot={shot} host={host} />
              ))}
            </div>
          )}
        </div>
      </section>

      {related.length > 0 && (
        <section aria-labelledby="oshte" className={styles.related}>
          <h2 id="oshte" className={styles.heading}>
            Още онова за...
          </h2>
          {/* Never a card for this page's own project: relatedTo leaves it
              out, and its cover's transition name must stay unique. */}
          <ul className={styles.cards}>
            {related.map((r) => (
              <ProjectCard key={r.slug} project={r} headingLevel="h3" />
            ))}
          </ul>
        </section>
      )}

      <Closing project={p} />

      {projectActions(p).length > 0 && (
        <StickyCta>
          <p className={styles.stickyTitle}>
            <span className={styles.stickyPhrase}>онова за</span>{' '}
            <span className={styles.stickyNoun}>{p.za}</span>
          </p>
          <Actions project={p} single />
        </StickyCta>
      )}
    </main>
  )
}
