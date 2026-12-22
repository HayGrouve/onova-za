import type { Metadata } from 'next'

import styles from '@/components/about/about.module.css'
import { Entry } from '@/components/about/entry'
import { PaintedName } from '@/components/about/painted-name'
import { Proof } from '@/components/about/proof'
import { Noun } from '@/components/board/noun'
import { Plate } from '@/components/board/plate'
import { Silhouette } from '@/components/board/silhouette'
import { JsonLd } from '@/components/json-ld'
import { buttonVariants } from '@/components/ui/button'
import { englishMailto, mailto } from '@/lib/contact'
import { paths } from '@/lib/paths'
import type { Project } from '@/lib/project-schema'
import { clientProjects, ownProjects, projects } from '@/lib/projects'
import { englishProfileGraph, pageMeta } from '@/lib/seo'
import { site } from '@/lib/site'
import { waysIn } from '@/lib/ways-in'

// The one page in English: for a recruiter, or a client who does not read
// Bulgarian. Everything it says about a project is that project's `en`.

export const metadata: Metadata = pageMeta({
  path: paths.english(),
  title: `${site.author.latinName}, web developer in ${site.author.latinCity}`,
  absoluteTitle: true,
  ownImage: true,
  locale: 'en_GB',
  description:
    'I’m Tsvetomir Tsekov, a full-stack web developer in Sofia, Bulgaria. I build websites for clients and small apps of my own, each named after what it’s for.',
})

const lastUpdate =
  projects
    .map((p) => p.updatedAt)
    .sort()
    .at(-1) ?? '2026-12-22'

// As on За мен: the first client's site hangs beside the name, the others
// follow it.
const [first, ...rest] = clientProjects

const listed = new Intl.ListFormat('en-GB', { type: 'conjunction' })
// "The talking one is in English", "X and Y have both": one sentence per language.
const speaks = (
  language: Project['uiLanguage'],
  one: string,
  many: string,
): string => {
  const names = ownProjects
    .filter((p) => p.uiLanguage === language)
    .map((p) => `the ${p.en.za} one`)
  if (names.length === 0) return ''
  const line = `${listed.format(names)} ${names.length > 1 ? many : one}.`
  return ` ${line[0].toUpperCase()}${line.slice(1)}`
}

const STATUS: Record<Project['status'], string | undefined> = {
  live: undefined,
  building: 'Not launched yet.',
  experiment: 'An experiment.',
  archived: 'No longer running.',
}

export default function EnglishPage() {
  const { author } = site
  return (
    <main id="main" data-flush="" className="overflow-x-clip">
      <JsonLd data={englishProfileGraph(lastUpdate)} />

      <div className={`shell ${styles.intro}`}>
        <header className={styles.who}>
          <PaintedName name={author.latinName} />
          <p className={styles.role}>
            {author.latinRole} in {author.latinCity}, Bulgaria.
          </p>
          <p className={styles.lede}>
            I build websites for clients, and small apps that I’d use myself.
          </p>
          <div className={styles.actions}>
            <a href={englishMailto} className={buttonVariants({ size: 'lg' })}>
              Write to me
            </a>
            <a
              href={author.profiles.linkedin}
              className={buttonVariants({ variant: 'quiet', size: 'lg' })}
            >
              LinkedIn
            </a>
          </div>
        </header>

        {first && (
          <Proof
            as="div"
            id="client-work"
            project={first}
            alt={{ cover: first.en.alt, onPhone: first.en.altOnPhone }}
            eager
            sizes="(min-width: 90rem) 520px, (min-width: 40rem) 37vw, 66vw"
            className={styles.lead}
          >
            <Words project={first} level="h2" />
          </Proof>
        )}

        <section
          aria-labelledby="client-work-title"
          className={styles.clients}
        >
          <div className={styles.clientsText}>
            <h2 id="client-work-title" className={styles.heading}>
              More client work
            </h2>
            <p>
              I start by asking what people should be able to do on the site:
              put together an order, ask for a quote, find a form.
            </p>
          </div>
          <ul className={styles.proofs}>
            {rest.map((p) => (
              <Proof
                key={p.slug}
                project={p}
                alt={{ cover: p.en.alt, onPhone: p.en.altOnPhone }}
                sizes="(min-width: 90rem) 340px, (min-width: 64rem) 24vw, (min-width: 40rem) 32vw, 45vw"
              >
                <Words project={p} />
              </Proof>
            ))}
          </ul>
        </section>
      </div>

      <Entry
        id="the-name"
        title={
          <>
            Why “<span lang="bg">онова за</span>”
          </>
        }
        usage={
          <>
            <span className={styles.said}>onova za</span>{' '}
            <i>Bulgarian, informal</i>
          </>
        }
        meaning="“The thing for…” What you say when you can’t remember what something is called, but you know what it does."
        example="“Pass me the thing for opening bottles.”"
      >
        <p>
          I took it literally, so on this site everything goes by what it’s for.
        </p>
      </Entry>

      <Plate id="apps" aria-labelledby="apps-title" className={styles.plate}>
        <div className={`shell ${styles.appsGrid}`}>
          <div>
            <h2 id="apps-title" className={styles.heading}>
              Apps of my own
            </h2>
            <p className={styles.appsLede}>
              No ads, no tracking cookies. Most are in Bulgarian.
              {speaks('en', 'is in English', 'are in English')}
              {speaks('both', 'has both', 'have both')}
            </p>
          </div>
          {/* role: a list without a box of its own (display: contents) stops
              being one for Safari. */}
          <ul role="list" className={styles.apps}>
            {ownProjects.map((p) => (
              <li key={p.slug}>
                <Silhouette name={p.silhouette} />
                <div>
                  <Words project={p} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </Plate>

      <div className={`shell ${styles.ending}`}>
        <section aria-labelledby="how-i-work" className={styles.howShort}>
          <h2 id="how-i-work" className={styles.heading}>
            How I work
          </h2>
          <p>
            You write to me directly. I tell you what I can and can’t do. You
            get a live link and can follow the site as I build it.
          </p>
        </section>
        <section aria-labelledby="contact" className={styles.contact}>
          <h2 id="contact" className={styles.heading}>
            What do you need a thing for?
          </h2>
          <p>Tell me what it should do. English or Bulgarian, both are fine.</p>
          <a href={englishMailto} className={buttonVariants({ size: 'lg' })}>
            Write to me
          </a>
          <ul className={styles.ways}>
            <li>
              <a href={mailto} className="address">
                {author.email}
              </a>
            </li>
            <li>
              <a href={author.profiles.github}>GitHub</a>
            </li>
            <li>
              <a href={author.profiles.linkedin}>LinkedIn</a>
            </li>
          </ul>
        </section>
        <Silhouette name="box" className={styles.box} />
      </div>
    </main>
  )
}

// A project in English: its за-фраза as it is, what that means, what it does
// and the way in, if it is out.
function Words({
  project: p,
  level: Heading = 'h3',
}: {
  project: Project
  level?: 'h2' | 'h3'
}) {
  const way = waysIn(p).at(0)
  const status = STATUS[p.status]
  return (
    <>
      <Heading>
        <span lang="bg">
          <span className="sr-only">онова за </span>
          <Noun za={p.za} className={styles.noun} />
        </span>
        <span className="sr-only">, </span>
        <span className={styles.gloss}>the thing for {p.en.za}</span>
      </Heading>
      <p>
        {p.en.client && <strong>{p.en.client}. </strong>}
        {p.en.line}
        {status && <strong> {status}</strong>}
      </p>
      {way && (
        <a href={way.href} className={styles.more}>
          {way.kind === 'open' ? 'Open' : 'Download'}
          <span className="sr-only"> the thing for {p.en.za}</span>
        </a>
      )}
    </>
  )
}
