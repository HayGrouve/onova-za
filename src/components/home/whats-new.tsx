import Link from 'next/link'

import { Silhouette } from '@/components/board/silhouette'
import type { NewsLine } from '@/lib/news'
import { paths } from '@/lib/paths'

import styles from './closing.module.css'

// The home page has room for this many.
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
    <section aria-labelledby="kakvo-novo" className={styles.news}>
      <h2 id="kakvo-novo" className={styles.heading}>
        Какво ново
      </h2>
      <ul className={styles.lines}>
        {lines.map(({ project, date, text }) => (
          <li key={`${project.slug} ${date} ${text}`} className={styles.line}>
            <Silhouette name={project.silhouette} className={styles.shape} />
            <div>
              <div className={styles.about}>
                <Link href={paths.project(project.slug)}>
                  <span className="sr-only">Онова за </span>
                  {project.za}
                </Link>
                <time dateTime={date}>{day.format(Date.parse(date))}</time>
              </div>
              <p>{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
