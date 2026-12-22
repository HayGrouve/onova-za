import Link from 'next/link'

import { Noun } from '@/components/board/noun'
import { Silhouette } from '@/components/board/silhouette'
import { STATUSES, TYPES } from '@/content/taxonomy'
import { domain } from '@/lib/domain'
import { paths } from '@/lib/paths'
import { nameAddsSomething, yearsLabel } from '@/lib/project-facts'
import type { Project } from '@/lib/project-schema'

import styles from './project-index.module.css'

// What it is and since when, in words. A Статус is said only when it is not
// "На живо". Each fact keeps its short words on one line.
const NBSP = '\u00a0'
function facts(p: Project) {
  const kind = p.type === 'desktop' ? 'За компютъра' : TYPES[p.type].label
  return [
    `${kind} ${yearsLabel(p.years).replaceAll(' ', NBSP)}`,
    p.akaunt && `С${NBSP}Акаунт`,
    p.status !== 'live' && STATUSES[p.status].label.replaceAll(' ', NBSP),
  ]
    .filter(Boolean)
    .join('. ')
}

function Row({ project: p }: { project: Project }) {
  const { live, download } = p.links
  const name = nameAddsSomething(p) ? p.name : undefined
  return (
    <li className={styles.row}>
      <Silhouette name={p.silhouette} className={styles.shape} />
      <h3 className={styles.noun}>
        <span className="sr-only">онова за </span>
        <Noun za={p.za} />
      </h3>
      <p className={styles.pitch}>
        {name && <strong>{name}. </strong>}
        {p.pitch}{' '}
        <Link href={paths.project(p.slug)} className={styles.more}>
          Повече
          <span className="sr-only"> за онова за {p.za}</span>
        </Link>
      </p>
      <p className={styles.facts}>{facts(p)}.</p>
      {live ? (
        <a href={live} className={styles.open}>
          Отвори
          <span className="sr-only">
            {' '}
            онова за {p.za} на {domain(live)}
          </span>
        </a>
      ) : (
        download && (
          <a href={download} className={styles.open}>
            Свали
            <span className="sr-only">
              {' '}
              онова за {p.za} от {domain(download)}
            </span>
          </a>
        )
      )}
    </li>
  )
}

// The Индекс: every project as one row, all nouns painted to one width, so
// the eye runs down the shapes and the words and stops where it wants to.
export function ProjectIndex({
  id,
  title,
  projects,
}: {
  id: string
  title: string
  projects: readonly Project[]
}) {
  return (
    <section aria-labelledby={id} className={styles.group}>
      <h2 id={id} className={styles.title}>
        {title}
      </h2>
      <ul className={styles.rows}>
        {projects.map((p) => (
          <Row key={p.slug} project={p} />
        ))}
      </ul>
    </section>
  )
}
