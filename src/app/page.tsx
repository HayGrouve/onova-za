import type { Metadata } from 'next'

import { Apps } from '@/components/home/apps'
import { Clients } from '@/components/home/clients'
import { Contact } from '@/components/home/contact'
import { Hero } from '@/components/home/hero'
import { JsonLd } from '@/components/json-ld'
import { heroProject } from '@/lib/board'
import { clientProjects, ownProjects } from '@/lib/projects'
import { homeGraph, pageMeta } from '@/lib/seo'
import { site } from '@/lib/site'

export const metadata: Metadata = pageMeta({
  path: '/',
  title: `${site.name}: приложения и сайтове от ${site.author.name}`,
  absoluteTitle: true,
  description:
    'Сайтове по поръчка и собствени приложения от Цветомир Цеков в София. Всяко е за нещо конкретно.',
})

const CLIENTS_ID = 'za-klienti'
const APPS_ID = 'prilozheniya'

// The hub, one thing at a time and in the order a stranger asks: whose is
// this and what does he do, what has he made for others, what has he made for
// himself, and how do I write to him.
export default function HomePage() {
  return (
    <main id="main" className="overflow-x-clip">
      <JsonLd data={homeGraph()} />
      <Hero project={heroProject(ownProjects)} nextId={CLIENTS_ID} />
      <Clients id={CLIENTS_ID} projects={clientProjects} />
      <Apps id={APPS_ID} projects={ownProjects} />
      <Contact />
    </main>
  )
}
