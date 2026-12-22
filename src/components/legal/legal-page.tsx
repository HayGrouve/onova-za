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

import styles from './legal-page.module.css'

export type LegalSection = {
  // Stable anchor: other pages, projects and Google's consent screen link to
  // it, so never rename one that is live.
  id: string
  title: string
  body: ReactNode
}

// One layout for /poveritelnost, /usloviya and /obrabotvane-na-danni: title,
// effective date, then a column of about 65 characters to read, with the
// contents beside it. The contents come from the same sections the page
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
    <Plate as="main" id="main" data-flush="">
      <div className="shell pb-[clamp(3rem,7vw,5rem)]">
        {head}
        <header className="max-w-[42rem] pt-[clamp(2rem,5vw,3.5rem)]">
          <h1 className="font-display text-[clamp(1.75rem,5vw,3.75rem)] leading-[1.05] font-extrabold hyphens-manual">
            {title}
          </h1>
          <p className="mt-4 text-xl leading-snug">{lead}</p>
          <p className="text-muted-foreground mt-4 text-[0.9375rem]">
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
        <nav aria-label="Съдържание" className="mt-8 max-w-[42rem] lg:hidden">
          <details className="group bg-surface">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 px-4 font-bold [&::-webkit-details-marker]:hidden">
              Съдържание
              <CaretDown
                weight="bold"
                aria-hidden="true"
                className="size-4 group-open:rotate-180 motion-safe:transition-transform"
              />
            </summary>
            <ol className="px-4 pb-2">
              {sections.map((s) => (
                <li key={s.id} className="border-border border-t">
                  <a href={`#${s.id}`} className="link-quiet block py-3">
                    {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </details>
        </nav>

        <div className="mt-8 grid gap-12 lg:mt-[clamp(2.5rem,5vw,3.5rem)] lg:grid-cols-[minmax(0,42rem)_17rem] lg:justify-between">
          <article
            className={`${styles.prose} max-w-[65ch] text-[1.0625rem] leading-relaxed`}
          >
            {sections.map((s) => (
              <section
                key={s.id}
                aria-labelledby={s.id}
                className="border-border border-t py-[clamp(2rem,4vw,2.75rem)] first:border-t-0 first:pt-0 last:pb-0"
              >
                <h2
                  id={s.id}
                  className="font-display text-[clamp(1.25rem,2.2vw,1.75rem)] leading-tight font-extrabold"
                >
                  {s.title}
                </h2>
                <div className="[&_a]:link-prose [&_code]:bg-surface [&_li]:marker:text-muted-foreground mt-4 space-y-4 [&_code]:rounded-sm [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-[0.9em] [&_h3]:pt-3 [&_h3]:text-lg [&_h3]:leading-snug [&_h3]:font-bold [&_strong]:font-semibold [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
                  {s.body}
                </div>
              </section>
            ))}
          </article>

          <nav aria-labelledby="sadarzhanie" className="hidden lg:block">
            <div className="lg:sticky-below-header max-h-[calc(100dvh-var(--header-h)-3rem)] overflow-y-auto">
              <h2 id="sadarzhanie" className="font-bold">
                Съдържание
              </h2>
              <ol className={`${styles.toc} mt-3`}>
                {sections.map((s) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`}>{s.title}</a>
                  </li>
                ))}
              </ol>
            </div>
          </nav>
        </div>
      </div>
    </Plate>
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
    <dl className="rounded-control divide-y divide-(--hairline-strong) px-4 shadow-[inset_0_0_0_1px_var(--hairline-strong)]">
      {rows.map(([label, value]) => (
        <div
          key={label}
          className="grid gap-0.5 py-3 sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-4"
        >
          <dt className="text-muted-foreground text-base">{label}</dt>
          <dd>{value}</dd>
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
