import { NOUN_EMS, Noun } from '@/components/board/noun'
import { STATUSES, TYPES } from '@/content/taxonomy'
import { domain } from '@/lib/domain'
import { nameAddsSomething, nameIsClient } from '@/lib/project-facts'
import type { Project } from '@/lib/project-schema'
import { stretch } from '@/lib/stretch'

import { Actions } from './actions'
import { Cover } from './cover'
import { signIn, uiLanguageLabel } from './facts'
import styles from './project.module.css'

// What you decide on, in a few words: what kind of thing it is, a Статус that
// is not "На живо", whether you sign in, where the button leads and, when it
// is not Bulgarian, the language of its screens. With no button there is
// nothing to decide: its place says why.
function Facts({ project: p }: { project: Project }) {
  const { live, download } = p.links
  if (!live && !download) return null
  const words = [
    p.type === 'desktop' ? 'За компютъра' : TYPES[p.type].label,
    p.status !== 'live' && STATUSES[p.status].label,
    signIn(p)?.label,
    uiLanguageLabel(p),
  ].filter(Boolean)
  return (
    <p className={styles.facts}>
      <strong>{words.join('. ')}.</strong>{' '}
      {live ? (
        <>
          Отваря се на <span className="address">{domain(live)}</span>.
        </>
      ) : (
        download && (
          <>
            Сваля се от <span className="address">{domain(download)}</span>.
          </>
        )
      )}
    </p>
  )
}

// The first screen holds the decision: "онова за {за}" painted to one width,
// whose it is, what it does, the one thing to do, and the real screen on its
// Контур beside it, standing on the plate below.
export function Hero({ project: p }: { project: Project }) {
  const client = p.client && !nameIsClient(p) ? `, ${p.client.name}` : ''
  return (
    <header className={styles.hero} data-frame={p.cover?.frame ?? 'none'}>
      <div className={styles.intro}>
        <h1 className={styles.title}>
          <span
            className={styles.phrase}
            style={{ fontStretch: `${stretch('онова за', NOUN_EMS)}%` }}
          >
            онова за
          </span>{' '}
          <Noun za={p.za} />
        </h1>
        {nameAddsSomething(p) && (
          <p className={styles.name}>
            {p.name}
            {client}
          </p>
        )}
        <p className={styles.pitch}>{p.pitch}</p>
        <Actions project={p} size="lg" slot="hero" />
        <Facts project={p} />
      </div>
      <Cover project={p} />
    </header>
  )
}
