import { CaretDown } from '@phosphor-icons/react/dist/ssr'
import { Fragment, type ReactNode } from 'react'

import {
  controller,
  effectiveDate,
  formatLegalDate,
  type LegalChange,
  type ProjectAnchor,
} from '@/lib/legal'

import { Plate } from '@/components/board/plate'

import sheet from '@/components/board/sheet.module.css'

import styles from './legal-page.module.css'

// The section you are in, marked in the contents. It stands here and not in
// the CSS module, because the build's CSS parser does not know
// `:target-current` yet and warns about it on every build.
const HERE = `.${styles.toc} a:target-current { font-weight: 800; text-decoration: underline; text-decoration-thickness: 4px; }`

export type LegalSection = {
  // Stable anchor: other pages, projects and Google's consent screen link to
  // it, so never rename one that is live.
  id: string
  title: string
  body: ReactNode
}

// One layout for /poveritelnost, /usloviya and /obrabotvane-na-danni: title,
// effective date and the contents on the board, the text on the plate, in a
// column of 60 to 75 characters. The contents come from the same sections the page
// renders, so the two can never disagree.
export function LegalPage({
  title,
  lead,
  changes,
  sections,
  head,
}: {
  title: string
  lead: ReactNode
  changes: readonly LegalChange[]
  sections: readonly LegalSection[]
  head?: ReactNode
}) {
  const since = effectiveDate(changes)
  const ahead = changes.find((c) => c.announced)?.date
  return (
    <main id="main" data-flush="" className={`${sheet.page} ${styles.page}`}>
      {head}
      <header className={styles.head}>
        <h1 className={`${sheet.title} ${styles.title}`}>{title}</h1>
        <p className={styles.lead}>{lead}</p>
        <p className="mt-3">
          В сила от <time dateTime={since}>{formatLegalDate(since)}</time>
          {/* True before and after that day, so the static page never lies. */}
          {ahead && (
            <>
              , с промяна от{' '}
              <time dateTime={ahead}>{formatLegalDate(ahead)}</time>
            </>
          )}
        </p>
      </header>

      {/* On a phone the contents would fill the first screen, so they fold
          away; from a laptop up they stay beside the text (below). */}
      <nav aria-label="Съдържание" className="pb-5 lg:hidden">
        <details className="group bg-contour">
          <summary className="flex min-h-13 cursor-pointer list-none items-center justify-between gap-4 px-4 font-bold [&::-webkit-details-marker]:hidden">
            Съдържание
            <CaretDown
              weight="bold"
              aria-hidden="true"
              className="size-4 group-open:rotate-180 motion-safe:transition-transform"
            />
          </summary>
          <ol className="px-4 pb-3">
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="link-quiet block py-2.5">
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
        </details>
      </nav>

      <nav aria-labelledby="sadarzhanie" className="hidden lg:block">
        <style>{HERE}</style>
        <div className={styles.contents}>
          <h2 id="sadarzhanie" className="text-lg font-extrabold">
            Съдържание
          </h2>
          <ol className={styles.toc}>
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`}>{s.title}</a>
              </li>
            ))}
          </ol>
        </div>
      </nav>

      <Plate as="div" className={`${sheet.sheet} ${styles.sheet}`}>
        <article className={styles.prose}>
          {sections.map((s) => (
            <section key={s.id} aria-labelledby={s.id}>
              <h2 id={s.id}>{s.title}</h2>
              <div className="[&_a]:link-prose [&_code]:bg-surface [&_li]:marker:text-muted-foreground mt-4 space-y-4 [&_code]:rounded-sm [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-[0.9em] [&_h3]:pt-3 [&_h3]:text-xl [&_h3]:leading-snug [&_h3]:font-extrabold [&_strong]:font-bold [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
                {s.body}
              </div>
            </section>
          ))}
        </article>
      </Plate>
    </main>
  )
}

// The "Промени" list, newest first.
export function ChangeList({ changes }: { changes: readonly LegalChange[] }) {
  return (
    <ul>
      {changes.map((c) => (
        <li key={`${c.date} ${c.text}`}>
          <time dateTime={c.date}>{formatLegalDate(c.date)}</time>: {c.text}
        </li>
      ))}
    </ul>
  )
}

// Two columns, label and value, that stay readable at phone width.
export function Facts({ rows }: { rows: readonly [string, ReactNode][] }) {
  return (
    <dl className="grid gap-[3px]">
      {rows.map(([label, value]) => (
        <div
          key={label}
          className="bg-surface rounded-control grid grid-cols-[minmax(0,1fr)] gap-0.5 px-4 py-3 sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-4"
        >
          <dt className="text-muted-foreground text-base">{label}</dt>
          <dd className="[overflow-wrap:anywhere]">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

// The address every legal page gives for questions about personal data.
export const ControllerEmail = () => (
  <a href={`mailto:${controller.email}`}>{controller.email}</a>
)

// The fixed headings of a project's section on /poveritelnost, in the order
// every project uses them (#31, decision 13), so a reader can compare
// projects point by point. A project fills each one; none can be skipped.
const projectPrivacyHeadings = [
  ['stores', 'Какво пази'],
  ['why', 'Защо'],
  ['where', 'Къде и при кои доставчици'],
  ['howLong', 'Колко време'],
  ['data', 'Изтегляне и Изтрий данните'],
  ['special', 'Специално'],
] as const

export type ProjectPrivacy = {
  id: ProjectAnchor
  // The project's name, like "Онова за сметката".
  title: string
  // One or two lines on what the project is, above the fixed headings.
  lead: ReactNode
} & Record<(typeof projectPrivacyHeadings)[number][0], ReactNode>

export function projectPrivacySection({
  id,
  title,
  lead,
  ...parts
}: ProjectPrivacy): LegalSection {
  return {
    id,
    title,
    body: (
      <>
        {lead}
        {projectPrivacyHeadings.map(([key, heading]) => (
          <Fragment key={key}>
            <h3>{heading}</h3>
            {parts[key]}
          </Fragment>
        ))}
      </>
    ),
  }
}
