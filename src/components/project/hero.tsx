import { nameAddsSomething, nameIsClient } from '@/lib/project-facts'
import { Status } from '@/components/project-card/status'
import { OWNERS, TYPES } from '@/content/taxonomy'
import { domain } from '@/lib/domain'
import type { Project } from '@/lib/project-schema'
import { cn } from '@/lib/utils'

import { Actions } from './actions'
import { Cover } from './cover'
import { signIn, uiLanguageLabel } from './facts'
import styles from './project.module.css'

// The facts you decide on, in one line: Статус, Вид, the address, whether
// you sign in and, when it is not Bulgarian, the language of its screens.
// Each has its name for a screen reader.
function Facts({ project: p }: { project: Project }) {
  const entry = signIn(p)
  const language = uiLanguageLabel(p)
  return (
    <div className={styles.factsClip}>
      <ul className={styles.facts}>
        <li>
          <span className="sr-only">Статус: </span>
          <Status status={p.status} />
        </li>
        {/* The H1 already names a client the project is named after. */}
        {p.client && (
          <li>
            {nameIsClient(p) ? OWNERS.client.label : `За ${p.client.name}`}
          </li>
        )}
        <li>
          <span className="sr-only">Вид: </span>
          {TYPES[p.type].label}
        </li>
        {p.links.live && (
          <li>
            <span className="sr-only">Адрес: </span>
            <span className={cn('font-mono', styles.host)}>
              {domain(p.links.live)}
            </span>
          </li>
        )}
        {entry && <li>{entry.label}</li>}
        {language && (
          <li>
            <span className="sr-only">Език: </span>
            {language}
          </li>
        )}
      </ul>
    </div>
  )
}

// The first screen holds the decision: "онова за {за}" (the H1, with the
// product's own name when it has one), what it does, the facts, the one
// thing to do, and the real screen beside it.
export function Hero({ project: p }: { project: Project }) {
  return (
    <header className={styles.hero} data-frame={p.cover?.frame ?? 'none'}>
      <div className={styles.intro}>
        <h1 className={styles.title}>
          <span className={styles.phrase}>онова за</span>{' '}
          <span className={styles.noun}>{p.za}</span>
          {nameAddsSomething(p) && (
            <>
              <span className="sr-only">: </span>
              <span className={styles.name}>{p.name}</span>
            </>
          )}
        </h1>
        {/* Without a screenshot the panel carries the pitch, so the longer
            description stands here instead (as on the project's card). */}
        <p className={styles.pitch}>{p.cover ? p.pitch : p.description}</p>
        <Facts project={p} />
        <Actions project={p} size="lg" slot="hero" note />
      </div>
      <Cover project={p} />
    </header>
  )
}
