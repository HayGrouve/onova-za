import type { Metadata } from 'next'
import Link from 'next/link'

import { ProjectCard } from '@/components/project-card/project-card'
import { buttonVariants } from '@/components/ui/button'
import { paths } from '@/lib/paths'
import { projects } from '@/lib/projects'

export const metadata: Metadata = {
  title: 'Няма такава страница',
  robots: { index: false },
}

// The first few projects in the registry's order (newest and most alive on
// top), skipping anything archived. As many as fit one row of cards.
const suggested = projects.filter((p) => p.status !== 'archived').slice(0, 4)

export default function NotFound() {
  return (
    <main
      id="main"
      className="shell pt-[clamp(2rem,5vw,3.5rem)] pb-[clamp(3rem,7vw,5rem)]"
    >
      <h1 className="font-display text-[clamp(3rem,7vw,5.5rem)] leading-[0.95] font-extrabold tracking-[-0.01em]">
        Няма такава страница.
      </h1>
      <p className="mt-4 max-w-[34rem] text-lg">
        Адресът е стар или е сбъркан. Ето откъде да продължиш.
      </p>
      <div className="mt-7 flex flex-wrap gap-2">
        <Link href={paths.home()} className={buttonVariants({ size: 'lg' })}>
          Към началото
        </Link>
        <Link
          href={paths.projects()}
          className={buttonVariants({ variant: 'secondary', size: 'lg' })}
        >
          Всички проекти
        </Link>
      </div>

      {suggested.length > 0 && (
        <section
          aria-labelledby="mozhe-bi"
          className="mt-[clamp(3rem,6vw,4.5rem)]"
        >
          {/* Each card below finishes the sentence: "онова за сметката". */}
          <h2
            id="mozhe-bi"
            className="font-display text-[clamp(2rem,3.4vw,2.75rem)] leading-none font-extrabold"
          >
            Може би търсиш онова за…
          </h2>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {suggested.map((p) => (
              <ProjectCard key={p.slug} project={p} headingLevel="h3" />
            ))}
          </ul>
        </section>
      )}
    </main>
  )
}
