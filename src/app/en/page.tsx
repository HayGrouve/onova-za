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
import { heroProjects } from '@/lib/board'
import { englishMailto, mailto } from '@/lib/contact'
import { paths } from '@/lib/paths'
import type { Project } from '@/lib/project-schema'
import { clientProjects, ownProjects, projects } from '@/lib/projects'
import { englishProfileGraph, pageMeta } from '@/lib/seo'
import { site } from '@/lib/site'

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

// The one beside the name: what hangs first on the home page too.
const [first] = heroProjects(projects, 1)

const listed = new Intl.ListFormat('en-GB', { type: 'conjunction' })
const inEnglish = ownProjects.filter((p) => p.uiLanguage === 'en')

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
            project={first}
            eager
            sizes="(min-width: 90rem) 300px, (min-width: 64rem) 21vw, 45vw"
            className={styles.leadTall}
          >
            <Words project={first} />
          </Proof>
        )}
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
          I took it literally, so everything I make is named after what it’s
          for.
        </p>
      </Entry>

      <section
        id="client-work"
        aria-labelledby="client-work-title"
        className={`shell ${styles.work}`}
      >
        <h2 id="client-work-title" className={styles.heading}>
          Client work
        </h2>
        <ul className={styles.workList}>
          {clientProjects.map((p, i) => (
            <Proof
              key={p.slug}
              project={p}
              sizes={
                i === 0
                  ? '(min-width: 90rem) 520px, (min-width: 64rem) 37vw, 45vw'
                  : '(min-width: 90rem) 340px, (min-width: 64rem) 24vw, 45vw'
              }
            >
              <Words project={p} />
            </Proof>
          ))}
        </ul>
      </section>

      <Plate id="apps" aria-labelledby="apps-title" className={styles.plate}>
        <div className={`shell ${styles.appsGrid}`}>
          <div>
            <h2 id="apps-title" className={styles.heading}>
              Apps of my own
            </h2>
            <p className={styles.appsLede}>
              No ads, no tracking cookies. They’re in Bulgarian
              {inEnglish.length > 0 &&
                `, except ${listed.format(inEnglish.map((p) => p.name))}, which ${inEnglish.length > 1 ? 'are' : 'is'} in English`}
              .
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

      <section aria-labelledby="contact" className={`shell ${styles.ending}`}>
        <div className={styles.contact}>
          <h2 id="contact" className={styles.heading}>
            And what’s your thing for?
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
        </div>
        <Silhouette name="box" className={styles.box} />
      </section>
    </main>
  )
}

// A project in English: its за-фраза as it is, what that means, what it does
// and the way in, if it is out.
function Words({ project: p }: { project: Project }) {
  const href = p.links.live ?? p.links.download
  const status = STATUS[p.status]
  return (
    <>
      <h3>
        <span lang="bg">
          <span className="sr-only">онова за </span>
          <Noun za={p.za} className={styles.noun} />
        </span>
        <span className="sr-only">, </span>
        <span className={styles.gloss}>the thing for {p.en.za}</span>
      </h3>
      <p>
        {p.en.client && <strong>{p.en.client}. </strong>}
        {p.en.line}
        {status && <strong> {status}</strong>}
      </p>
      {href && (
        <a href={href} className={styles.more}>
          {p.links.live ? 'Open' : 'Download'}
          <span className="sr-only"> the thing for {p.en.za}</span>
        </a>
      )}
    </>
  )
}
