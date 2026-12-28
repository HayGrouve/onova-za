import type { Metadata } from 'next'

import styles from '@/components/about/about.module.css'
import { Entry } from '@/components/about/entry'
import { PaintedName } from '@/components/about/painted-name'
import { Proof } from '@/components/about/proof'
import { Noun } from '@/components/board/noun'
import { Plate } from '@/components/board/plate'
import { Silhouette } from '@/components/board/silhouette'
import { CopyAddress } from '@/components/copy-address'
import { JsonLd } from '@/components/json-ld'
import { buttonVariants } from '@/components/ui/button'
import { englishMailto, mailto } from '@/lib/contact'
import { paths } from '@/lib/paths'
import { nameAddsSomething } from '@/lib/project-facts'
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
    'I’m Tsvetomir Tsekov, a full-stack web developer in Sofia, Bulgaria. I build client websites and focused apps of my own, each named after what it does.',
})

const lastUpdate =
  projects
    .map((p) => p.updatedAt)
    .sort()
    .at(-1) ?? '2026-12-22'

// As on За мен: the first client's site hangs beside the name, the others
// follow it.
const [first, ...rest] = clientProjects

const isLatin = (s: string) => !/\p{Script=Cyrillic}/u.test(s)

// How an own app is named in prose on /en: its own Latin name when it has
// one ("Dictum"), otherwise a plain phrase from its English gloss
// ("the camping app", or "the thing for the bill" if the gloss starts with "the").
const appLabel = (p: Project): string => {
  if (isLatin(p.name)) return p.name
  return p.en.za.startsWith('the ')
    ? `the thing for ${p.en.za}`
    : `the ${p.en.za} app`
}

const listed = new Intl.ListFormat('en-GB', { type: 'conjunction' })

// One natural sentence summarising the interface languages of own apps.
function languageNote(apps: readonly Project[]): string {
  const enApps = apps.filter((p) => p.uiLanguage === 'en').map(appLabel)
  const bothApps = apps.filter((p) => p.uiLanguage === 'both').map(appLabel)
  if (enApps.length === 0 && bothApps.length === 0) {
    return 'All of them are in Bulgarian.'
  }
  const enClause =
    enApps.length > 0
      ? `${listed.format(enApps)} ${enApps.length > 1 ? 'are' : 'is'} in English`
      : ''
  if (bothApps.length === 0) {
    return `Most are in Bulgarian, while ${enClause}.`
  }
  const bothVerb = bothApps.length > 1 ? 'support' : 'supports'
  if (enApps.length === 0) {
    return `Most are in Bulgarian, while ${listed.format(bothApps)} ${bothVerb} both Bulgarian and English.`
  }
  return `Most are in Bulgarian, while ${enClause} and ${listed.format(bothApps)} ${bothVerb} both.`
}

const STATUS: Record<Project['status'], string | undefined> = {
  live: undefined,
  building: 'Work in progress.',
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
            I build custom websites for clients and apps of my own, each made to
            do one job well.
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
            <CopyAddress lang="en" />
          </div>
        </header>

        {first && (
          <Proof
            as="div"
            id="client-work"
            project={first}
            alt={first.en.alt}
            hung
            sizes="(min-width: 90rem) 520px, (min-width: 40rem) 37vw, 66vw"
            className={styles.lead}
          >
            <h2 id="client-work-lead" className="sr-only">
              Client work
            </h2>
            <Words project={first} />
          </Proof>
        )}

        <section aria-labelledby="client-work-title" className={styles.clients}>
          <div className={styles.clientsText}>
            <h2 id="client-work-title" className={styles.heading}>
              More client work
            </h2>
            <p>
              Every client site starts with what visitors actually need to do on
              it: place an order, request a quote, or find the right form.
              Everything else is built around that.
            </p>
          </div>
          <ul className={styles.proofs}>
            {rest.map((p) => (
              <Proof
                key={p.slug}
                project={p}
                alt={p.en.alt}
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
          I took the phrase literally. Instead of inventing clever brand names,
          I name every project after the job it does.
        </p>
      </Entry>

      <Plate id="apps" aria-labelledby="apps-title" className={styles.plate}>
        <div className={`shell ${styles.appsGrid}`}>
          <div>
            <h2 id="apps-title" className={styles.heading}>
              Apps of my own
            </h2>
            <p className={styles.appsLede}>
              No ads and no tracking cookies. {languageNote(ownProjects)}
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
            You deal directly with me from the first email to launch. I’m
            upfront about what I can take on and what isn’t a good fit. While I
            build the site, you get a live link to follow progress and shape it
            along the way.
          </p>
        </section>
        <section aria-labelledby="contact" className={styles.contact}>
          <h2 id="contact" className={styles.heading}>
            What do you need built?
          </h2>
          <p>
            Tell me what it should do, even if it doesn’t have a name yet, or
            write if you’re hiring. English and Bulgarian both work.
          </p>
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
function Words({ project: p }: { project: Project }) {
  const way = waysIn(p).at(0)
  const status = STATUS[p.status]
  const label = p.en.client
    ? `For ${p.en.client}`
    : isLatin(p.name) && nameAddsSomething(p)
      ? p.name
      : undefined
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
        {label && <strong>{label}. </strong>}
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
