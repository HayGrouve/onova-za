import type { Metadata } from 'next'

import { GroupHeading } from '@/components/group-heading'
import { ProjectIndex } from '@/components/index/project-index'
import { JsonLd } from '@/components/json-ld'
import { Status } from '@/components/project-card/status'
import { OWNERS, STATUSES } from '@/content/taxonomy'
import { paths } from '@/lib/paths'
import { projectCount } from '@/lib/project-facts'
import type { Project } from '@/lib/project-schema'
import { clientProjects, ownProjects, projects } from '@/lib/projects'
import { collectionGraph, pageMeta } from '@/lib/seo'

// The page says in its lede what it promises in search results.
const DESCRIPTION =
  'Всички приложения и сайтове на едно място: какво прави всяко, дали работи и от кога е.'

export const metadata: Metadata = pageMeta({
  path: paths.projects(),
  title: 'Всички проекти',
  description: DESCRIPTION,
})

const groups = [
  { id: 'moi', title: OWNERS.own.plural, items: ownProjects },
  { id: 'za-klienti', title: OWNERS.client.plural, items: clientProjects },
].filter((g) => g.items.length > 0)

// How many projects there are in each Статус, in the taxonomy's order.
const statusCounts = (Object.keys(STATUSES) as Project['status'][])
  .map((status) => ({
    status,
    count: projects.filter((p) => p.status === status).length,
  }))
  .filter((s) => s.count > 0)

export default function ProjectsPage() {
  return (
    <main id="main" className="shell">
      <JsonLd data={collectionGraph(projects)} />
      <header className="pt-[clamp(2rem,5vw,3.5rem)] pb-[clamp(1.75rem,3.5vw,2.5rem)]">
        <h1 className="font-display text-[clamp(3rem,7vw,5.5rem)] leading-[0.95] font-extrabold tracking-[-0.01em]">
          Всички проекти
        </h1>
        <p className="text-muted-foreground mt-4 max-w-[36rem] text-[1.0625rem] leading-normal sm:text-lg">
          {DESCRIPTION}
        </p>
        {projects.length > 0 && (
          // The dashboard line: how many there are, and how many in each
          // Статус. With one Статус for all of them, it says so in a plain
          // sentence.
          <ul
            aria-label="Общо"
            className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.9375rem]"
          >
            {statusCounts.length === 1 ? (
              <li>
                <span className="font-semibold">
                  {projectCount(projects.length)},
                </span>{' '}
                {
                  STATUSES[statusCounts[0].status][
                    projects.length === 1 ? 'one' : 'all'
                  ]
                }
              </li>
            ) : (
              <>
                <li className="font-semibold">
                  {projectCount(projects.length)}
                </li>
                {statusCounts.map(({ status, count }) => (
                  <li key={status} className="flex items-center gap-1.5">
                    <span className="tabular-nums">{count}</span>
                    <Status status={status} />
                  </li>
                ))}
              </>
            )}
          </ul>
        )}
      </header>

      {projects.length === 0 ? (
        <p className="text-lg">Още няма проекти. Първият е на път.</p>
      ) : (
        groups.map((g) => (
          <section
            key={g.id}
            aria-labelledby={g.id}
            className="mt-12 first-of-type:mt-0"
          >
            <GroupHeading id={g.id} only={groups.length === 1}>
              {g.title}
            </GroupHeading>
            <ProjectIndex projects={g.items} labelledBy={g.id} />
          </section>
        ))
      )}
    </main>
  )
}
