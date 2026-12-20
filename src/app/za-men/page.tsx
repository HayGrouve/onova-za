import { ArrowUpRight, EnvelopeSimple } from '@phosphor-icons/react/dist/ssr'
import type { Metadata, Route } from 'next'
import Link from 'next/link'
import { Fragment } from 'react'

import { JsonLd } from '@/components/json-ld'
import { ProjectCard } from '@/components/project-card/project-card'
import { buttonVariants } from '@/components/ui/button'
import { paths } from '@/lib/paths'
import { nameAddsSomething, projectCount } from '@/lib/project-facts'
import { projects } from '@/lib/projects'
import { pageMeta, profileGraph } from '@/lib/seo'
import { heroProjects, shelves } from '@/lib/shelves'
import { site } from '@/lib/site'

export const metadata: Metadata = pageMeta({
  path: paths.about(),
  title: `За мен: ${site.author.name}, уеб разработчик`,
  description:
    'Цветомир Цеков, уеб разработчик от София. Защо кръщавам проектите си „онова за“ и как да се свържеш с мен.',
})

// The newest project update doubles as the page's own "last modified".
const lastUpdate =
  projects
    .map((p) => p.updatedAt)
    .sort()
    .at(-1) ?? '2026-10-05'

// Everything the page says about the projects is read from the registry.
// The first few за-фрази show how the naming works.
const examples = projects.slice(0, 3)
// A project with a name of its own shows that it has both.
const named = projects.find(nameAddsSomething)
// The same Рафтове as the home page, each with its count and its anchor there.
const shelfCounts = shelves(projects).map((shelf) => ({
  id: shelf.id,
  // "С един Акаунт" inside a sentence: "4 с един Акаунт".
  label: `${shelf.projects.length} ${shelf.title[0].toLocaleLowerCase('bg')}${shelf.title.slice(1)}`,
  href: `${paths.home()}#${shelf.id}` as Route,
}))
const withAkaunt = projects.some((p) => p.akaunt)
// A few to look at, picked the way the home page's hero picks.
const shown = heroProjects(projects, 3)

const h2 =
  'font-display text-[clamp(2rem,3.4vw,2.75rem)] leading-none font-extrabold tracking-[-0.005em]'
const prose = 'text-[1.0625rem] leading-relaxed'

export default function AboutPage() {
  const { author } = site
  return (
    <main id="main" className="shell">
      <JsonLd data={profileGraph(lastUpdate)} />

      {/* On a wide screen the contact card stands beside the name and the
          story runs under both; on a phone it comes after the story. */}
      <div className="grid gap-y-12 pt-[clamp(2rem,5vw,3.5rem)] lg:grid-cols-[minmax(0,1fr)_21.5rem] lg:gap-x-16 lg:gap-y-16">
        <header className="lg:col-start-1 lg:row-start-1">
          <h1 className="font-display text-[clamp(3rem,7vw,5.5rem)] leading-[0.95] font-extrabold tracking-[-0.01em]">
            {author.name}
          </h1>
          <p className="mt-4 text-xl leading-snug font-semibold sm:text-[1.375rem]">
            {author.role} от {author.city}.
          </p>
        </header>

        <section
          aria-labelledby="zashto"
          className="grid gap-y-5 lg:col-span-2 lg:row-start-2 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-14"
        >
          <h2
            id="zashto"
            className={`${h2} lg:col-start-2 lg:row-start-1 lg:pt-2`}
          >
            Защо „онова за“
          </h2>

          {/* The name, as a dictionary would have it: the word, what it
              means and how you would use it. data-definition tells the
              footer to leave its own copy out (site-footer.module.css). */}
          <dl
            data-definition=""
            className="rounded-card md:rounded-panel flex flex-col justify-center bg-[color-mix(in_oklab,var(--surface)_70%,var(--background))] p-6 shadow-[inset_0_0_0_1px_var(--hairline)] sm:p-9 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:p-11"
          >
            <dt className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <span className="font-display text-[clamp(3rem,6vw,5rem)] leading-[0.9] font-extrabold tracking-[-0.01em]">
                онова за
              </span>
              <i className="text-muted-foreground text-lg">разг.</i>
            </dt>
            <dd className="mt-4 max-w-[30rem] text-xl leading-snug hyphens-manual sm:text-[1.375rem]">
              Каквото казваш, когато не помниш как се казва нещо, но знаеш за
              какво е.
            </dd>
            <dd className="text-muted-foreground mt-3 text-[1.0625rem] leading-normal hyphens-manual italic">
              „Дай ми онова за отваряне на бутилки.“
            </dd>
          </dl>

          <div
            className={`max-w-[40rem] space-y-4 lg:col-start-2 lg:row-start-2 ${prose}`}
          >
            {/* A за-фраза or a name inside running text is never hyphenated. */}
            <p>
              Взех израза буквално. Вместо да измислям помпозни имена, кръщавам
              проектите по работата им
              {examples.map((p, i) => (
                <Fragment key={p.slug}>
                  {i === 0 ? ': ' : ', '}
                  <span className="hyphens-manual">онова за {p.za}</span>
                </Fragment>
              ))}
              .
            </p>
            {named && (
              <p>
                Някои все пак си имат собствено име.{' '}
                <span className="hyphens-manual">{named.name}</span> например
                тук минава като{' '}
                <span className="hyphens-manual">„онова за {named.za}“</span>.
              </p>
            )}
            <p>
              Няма списъци с технологии и сложни думи. Важното е за какво ти
              върши работа.
            </p>
          </div>
        </section>

        <section
          aria-labelledby="pishi-mi"
          className="rounded-card bg-raised shadow-raised p-6 lg:col-start-2 lg:row-start-1 lg:self-start"
        >
          <h2
            id="pishi-mi"
            className="font-display text-[2rem] leading-none font-extrabold tracking-[-0.005em]"
          >
            Връзка
          </h2>
          <div className="mt-5 flex flex-wrap gap-2">
            <a href={`mailto:${author.email}`} className={buttonVariants()}>
              <EnvelopeSimple weight="bold" aria-hidden="true" />
              Пиши ми
            </a>
          </div>
          {/* The address in full, to read or copy. */}
          <p className="text-muted-foreground mt-3 font-mono text-[0.8125rem] leading-normal">
            {author.email}
          </p>
          {/* Contact first, then profiles: the footer's order. */}
          <ul className="border-hairline mt-5 flex flex-wrap gap-2 border-t pt-5">
            <li>
              <a
                href={author.profiles.github}
                className={buttonVariants({ variant: 'secondary' })}
              >
                GitHub
                <ArrowUpRight aria-hidden="true" />
              </a>
            </li>
            <li>
              <a
                href={author.profiles.linkedin}
                className={buttonVariants({ variant: 'secondary' })}
              >
                LinkedIn
                <ArrowUpRight aria-hidden="true" />
              </a>
            </li>
          </ul>
        </section>
      </div>

      {projects.length > 0 && (
        <section
          aria-labelledby="proektite"
          className="mt-[clamp(3.5rem,7vw,5.5rem)]"
        >
          <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-end md:gap-x-8">
            <div>
              <h2 id="proektite" className={h2}>
                Всяко е за нещо
              </h2>
              <p
                className={`text-muted-foreground mt-3 max-w-[40rem] ${prose}`}
              >
                {projectCount(projects.length)}:{' '}
                {shelfCounts.map((shelf, i) => (
                  <Fragment key={shelf.id}>
                    {i > 0 && (i === shelfCounts.length - 1 ? ' и ' : ', ')}
                    <Link
                      href={shelf.href}
                      className="link-prose text-foreground hyphens-manual"
                    >
                      {shelf.label}
                    </Link>
                  </Fragment>
                ))}
                .
                {withAkaunt &&
                  ' За тези с Вход ти трябва само един Акаунт: влизаш веднъж и си вътре навсякъде.'}
              </p>
            </div>
            <p>
              <Link
                href={paths.projects()}
                className={buttonVariants({ variant: 'secondary' })}
              >
                Всички проекти
              </Link>
            </p>
          </div>

          <ul className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((p) => (
              <ProjectCard key={p.slug} project={p} headingLevel="h3" />
            ))}
          </ul>
        </section>
      )}

      {/* For recruiters and anyone who reads English: who, what and how to
          reach him, kept quiet at the end so it never competes with the
          Bulgarian page above. */}
      <section
        lang="en"
        aria-labelledby="in-english"
        className="border-hairline mt-[clamp(3.5rem,7vw,5.5rem)] max-w-[40rem] border-t pt-8"
      >
        <h2 id="in-english" className="text-lg leading-snug font-semibold">
          In English
        </h2>
        <p className={`mt-3 ${prose}`}>
          I&apos;m {author.latinName}, a web developer in Sofia. I build small
          apps and sites and name them after what they do:{' '}
          <span lang="bg">онова за</span> is Bulgarian for “that thing for”. The
          site is in Bulgarian, and I&apos;m happy to chat in English. Write to
          me at{' '}
          <a href={`mailto:${author.email}`} className="link-prose">
            {author.email}
          </a>{' '}
          or find me on{' '}
          <a href={author.profiles.linkedin} className="link-prose">
            LinkedIn
          </a>
          .
        </p>
      </section>
    </main>
  )
}
