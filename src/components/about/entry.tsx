import type { ReactNode } from 'react'

import { NOUN_EMS } from '@/components/board/noun'
import { stretch } from '@/lib/stretch'

import styles from './about.module.css'

// The thing for opening bottles and the cap it took off, in the family of
// lib/silhouettes.ts. They are kept out of that list because they are no
// project's: they are the example in the entry below, painted and never
// named, which is the whole idea of the site.
const OPENER =
  'M30 128A74 70 0 1 1 124 128C110 139 105 150 105 166L111 300A34 34 0 0 1 43 300L49 166C49 150 44 139 30 128ZM120 84A44 40 0 1 0 34 84A9 9 0 0 0 43 100L48 100A6 6 0 0 0 54 94A6 6 0 0 1 60 88L94 88A6 6 0 0 1 100 94A6 6 0 0 0 106 100L111 100A9 9 0 0 0 120 84ZM88 298A11 11 0 1 0 66 298A11 11 0 1 0 88 298Z'
const CAP =
  'M74.0 40.0A6.1 6.1 0 0 1 71.9 51.6A6.1 6.1 0 0 1 66.0 61.9A6.1 6.1 0 0 1 57.0 69.4A6.1 6.1 0 0 1 45.9 73.5A6.1 6.1 0 0 1 34.1 73.5A6.1 6.1 0 0 1 23.0 69.4A6.1 6.1 0 0 1 14.0 61.9A6.1 6.1 0 0 1 8.1 51.6A6.1 6.1 0 0 1 6.0 40.0A6.1 6.1 0 0 1 8.1 28.4A6.1 6.1 0 0 1 14.0 18.1A6.1 6.1 0 0 1 23.0 10.6A6.1 6.1 0 0 1 34.1 6.5A6.1 6.1 0 0 1 45.9 6.5A6.1 6.1 0 0 1 57.0 10.6A6.1 6.1 0 0 1 66.0 18.1A6.1 6.1 0 0 1 71.9 28.4A6.1 6.1 0 0 1 74.0 40.0ZM67.2 40A27.2 27.2 0 1 0 12.8 40A27.2 27.2 0 1 0 67.2 40ZM62.4 40A22.4 22.4 0 1 1 17.6 40A22.4 22.4 0 1 1 62.4 40Z'

// "онова за" as a dictionary has it: the word, how it is used, what it means
// and an example. data-definition tells the footer to leave its own copy out
// (site-footer.module.css).
export function Entry({
  id,
  title,
  usage,
  meaning,
  example,
  children,
  after,
}: {
  id: string
  // The section's name, for a screen reader: the word itself is the title
  // you see.
  title: ReactNode
  usage: ReactNode
  meaning: ReactNode
  example: ReactNode
  children: ReactNode
  // What follows, clear of the shapes.
  after?: ReactNode
}) {
  return (
    <section aria-labelledby={id} className={`shell ${styles.entry}`}>
      <h2 id={id} className="sr-only">
        {title}
      </h2>
      <div className={styles.entryTop}>
        <dl data-definition="" className={styles.definition}>
          <dt>
            <span
              lang="bg"
              className={styles.term}
              style={{ fontStretch: `${stretch('онова за', NOUN_EMS)}%` }}
            >
              онова за
            </span>{' '}
            <span className={styles.usage}>{usage}</span>
          </dt>
          <dd className={styles.meaning}>{meaning}</dd>
          <dd className={styles.example}>{example}</dd>
        </dl>
        <svg
          viewBox="0 0 154 336"
          aria-hidden="true"
          focusable="false"
          className={styles.opener}
        >
          <path d={OPENER} />
        </svg>
        <svg
          viewBox="0 0 80 80"
          aria-hidden="true"
          focusable="false"
          className={styles.cap}
        >
          <path d={CAP} />
        </svg>
        <div className={styles.why}>{children}</div>
      </div>
      {after}
    </section>
  )
}
