import {
  ArrowUpRight,
  CaretRight,
  DownloadSimple,
} from '@phosphor-icons/react/dist/ssr'
import Link from 'next/link'

import { Status } from '@/components/project-card/status'
import { TYPES } from '@/content/taxonomy'
import { accent } from '@/lib/accent'
import { domain } from '@/lib/domain'
import { paths } from '@/lib/paths'
import { nameAddsSomething, yearsLabel } from '@/lib/project-facts'
import type { Project } from '@/lib/project-schema'

import styles from './project-index.module.css'

// Where the project lives: its address, or the download when it has none.
function Address({ project: p }: { project: Project }) {
  if (p.links.live) {
    return (
      <a href={p.links.live} className={`${styles.out} ${styles.host}`}>
        <span className="sr-only">Отвори онова за {p.za}: </span>
        {domain(p.links.live)}
        <ArrowUpRight aria-hidden="true" />
      </a>
    )
  }
  if (p.links.download) {
    return (
      <a href={p.links.download} className={styles.out}>
        Свали
        <span className="sr-only"> онова за {p.za}</span>
        <DownloadSimple aria-hidden="true" />
      </a>
    )
  }
  return <span className={styles.none}>без публичен адрес</span>
}

// The table's elements are laid out as grids in CSS (and as a stacked list
// on a phone), which can drop their built-in table semantics, so every role
// is spelled out.
function Row({ project: p }: { project: Project }) {
  return (
    <tr role="row" className={styles.row} {...accent(p.hue)}>
      <th role="rowheader" scope="row" className={styles.project}>
        <Link href={paths.project(p.slug)} className={styles.link}>
          <span className={styles.phrase}>онова за</span>{' '}
          <span className={styles.noun}>{p.za}</span>
        </Link>
        <p className={styles.pitch}>
          {nameAddsSomething(p) && (
            <span className={styles.name}>{p.name}. </span>
          )}
          {p.pitch}
        </p>
      </th>
      <td role="cell" className={styles.status}>
        <Status status={p.status} />
      </td>
      <td role="cell" className={styles.type}>
        {TYPES[p.type].label}
      </td>
      <td role="cell" className={styles.years}>
        {yearsLabel(p.years)}
      </td>
      <td role="cell" className={styles.address}>
        <Address project={p} />
        {/* Says the row itself leads somewhere: to the project's page. */}
        <CaretRight className={styles.chevron} aria-hidden="true" />
      </td>
    </tr>
  )
}

// The Индекс: every project as one row with its Статус, Вид, years and
// address. A table with clear columns on a wide screen, a stacked list on a
// phone. It doubles as the owner's dashboard.
export function ProjectIndex({
  projects,
  labelledBy,
}: {
  projects: readonly Project[]
  // The id of the heading that names this table.
  labelledBy: string
}) {
  return (
    <table role="table" aria-labelledby={labelledBy} className={styles.table}>
      <thead role="rowgroup" className={styles.head}>
        <tr role="row" className={styles.headRow}>
          <th role="columnheader" scope="col">
            Проект
          </th>
          <th role="columnheader" scope="col">
            Статус
          </th>
          <th role="columnheader" scope="col">
            Вид
          </th>
          <th role="columnheader" scope="col">
            Години
          </th>
          <th role="columnheader" scope="col">
            Адрес
          </th>
        </tr>
      </thead>
      <tbody role="rowgroup" className={styles.body}>
        {projects.map((p) => (
          <Row key={p.slug} project={p} />
        ))}
      </tbody>
    </table>
  )
}
