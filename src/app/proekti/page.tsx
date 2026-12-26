import type { Metadata } from 'next'

import { ProjectIndex } from '@/components/index/project-index'
import { WhatsNew } from '@/components/index/whats-new'
import { JsonLd } from '@/components/json-ld'
import { AskForSite } from '@/components/project/closing'
import { OWNERS } from '@/content/taxonomy'
import { recentNews } from '@/lib/news'
import { paths } from '@/lib/paths'
import { clientProjects, ownProjects, projects } from '@/lib/projects'
import { collectionGraph, pageMeta } from '@/lib/seo'

// The page says in its lede what it promises in search results.
const DESCRIPTION =
  'Сайтовете за клиенти и моите приложения на едно място: за какво са, откога ги има и къде да ги намериш.'

export const metadata: Metadata = pageMeta({
  path: paths.projects(),
  title: 'Всички проекти',
  description: DESCRIPTION,
})

// Built again at most once a day, so a line in Какво ново that has turned 90
// days old goes away without a deploy.
export const revalidate = 86400

// In the order of the home page: work for others first.
const groups = [
  { id: 'za-klienti', title: OWNERS.client.plural, items: clientProjects },
  { id: 'moi', title: OWNERS.own.plural, items: ownProjects },
].filter((g) => g.items.length > 0)

export default function ProjectsPage() {
  return (
    <main id="main" className="shell">
      <JsonLd data={collectionGraph(groups.flatMap((g) => g.items))} />
      <header className="grid gap-x-16 gap-y-3 pt-[clamp(1rem,3vw,2.5rem)] pb-[clamp(1.5rem,3vw,2.25rem)] lg:grid-cols-[auto_minmax(0,1fr)] lg:items-end">
        <h1 className="font-display -ml-[0.05em] text-[min(13.5vw,clamp(2.125rem,1rem+4.6vw,5rem))] leading-[1.02] font-extrabold [font-stretch:84%]">
          Всички проекти
        </h1>
        <p className="max-w-[26rem] text-lg leading-snug font-medium md:max-w-none lg:max-w-[26rem] lg:pb-2">
          {DESCRIPTION}
        </p>
      </header>
      {groups.map((g) => (
        <ProjectIndex key={g.id} id={g.id} title={g.title} projects={g.items} />
      ))}
      <WhatsNew news={recentNews(projects, new Date())} />
      <AskForSite heading="Трябва ти сайт?" />
    </main>
  )
}
