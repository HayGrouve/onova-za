import Link from 'next/link'

import type { NewsLine } from '@/lib/news'
import { paths } from '@/lib/paths'

import styles from './project-index.module.css'

// There is room for this many.
const LINES = 4

// "21 декември". No year: a line is never older than 90 days (lib/news.ts).
const day = new Intl.DateTimeFormat('bg-BG', {
  day: 'numeric',
  month: 'long',
  timeZone: 'UTC',
})

// The last few changes in the projects, newest first, each with the way to
// its project. With nothing recent there is no section at all.
export function WhatsNew({ news }: { news: readonly NewsLine[] }) {
  const lines = news.slice(0, LINES)
  if (lines.length === 0) return null
  return (
    <section aria-labelledby="kakvo-novo" className={styles.group}>
      <h2 id="kakvo-novo" className={styles.title}>
        Какво ново
      </h2>
      <ul className={styles.news}>
        {lines.map(({ project, date, text }) => (
          <li key={`${project.slug} ${date} ${text}`}>
            <Link href={paths.project(project.slug)} className={styles.about}>
              <span className="sr-only">Онова за </span>
              {project.za}
            </Link>
            <time dateTime={date}>{day.format(Date.parse(date))}</time>
            <p>{text}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
