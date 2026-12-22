import type { Metadata } from 'next'

import { CoverOwner } from '@/components/board/cover-owner'
import { Apps } from '@/components/home/apps'
import { Clients } from '@/components/home/clients'
import { Closing } from '@/components/home/closing'
import { Hero } from '@/components/home/hero'
import { Jobs } from '@/components/home/jobs'
import { JsonLd } from '@/components/json-ld'
import { heroProjects } from '@/lib/board'
import { recentNews } from '@/lib/news'
import { clientProjects, ownProjects, projects } from '@/lib/projects'
import { homeGraph, pageMeta } from '@/lib/seo'
import { site } from '@/lib/site'

export const metadata: Metadata = pageMeta({
  path: '/',
  title: `${site.name}: малки приложения и сайтове от ${site.author.name}`,
  absoluteTitle: true,
  description:
    'Малки приложения за всеки ден и сайтове по поръчка от Цветомир Цеков. Всяко е за нещо конкретно.',
})

// Built again at most once a day, so a line in Какво ново that has turned 90
// days old goes away without a deploy.
export const revalidate = 86400

const APPS_ID = 'prilozheniya'

// The hub, in the order a stranger asks: what is this and whose, what has he
// made for others, what can he make for me, what can I use right now, is it
// alive, and how do I write to him.
export default function HomePage() {
  return (
    <main id="main" className="overflow-x-clip">
      <JsonLd data={homeGraph()} />
      {/* The hero's stage and the board below can hang the same project;
          this decides which of the two is lifted into its page. */}
      <CoverOwner>
        <Hero items={heroProjects(projects)} appsId={APPS_ID} />
        <Clients projects={clientProjects} />
        <Jobs />
        <Apps id={APPS_ID} projects={ownProjects} />
      </CoverOwner>
      <Closing
        news={recentNews(projects, new Date())}
        clients={clientProjects}
      />
    </main>
  )
}
