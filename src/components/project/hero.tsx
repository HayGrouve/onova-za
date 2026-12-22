import { NOUN_EMS, Noun } from '@/components/board/noun'
import { STATUSES, TYPES } from '@/content/taxonomy'
import { nameAddsSomething, nameIsClient } from '@/lib/project-facts'
import type { Project } from '@/lib/project-schema'
import { stretch } from '@/lib/stretch'
import { waysIn } from '@/lib/ways-in'

import { Actions } from './actions'
import { Cover } from './cover'
import { signIn, uiLanguageLabel } from './facts'
import styles from './project.module.css'

const listed = new Intl.ListFormat('bg', { type: 'conjunction' })

// What you decide on, in a few words: what kind of thing it is or which
// computers it runs on, a Статус that is not "На живо", whether you sign in,
// where the button leads and which file to take there, and, when it is not
// Bulgarian, the language of its screens. With no button there is nothing to
// decide: its place says why.
function Facts({ project: p }: { project: Project }) {
  const [way] = waysIn(p)
  if (!way) return null
  const words = [
    p.files
      ? `За ${listed.format(p.files.map((f) => f.system))}`
      : TYPES[p.type].label,
    p.status !== 'live' && STATUSES[p.status].label,
    signIn(p)?.label,
    uiLanguageLabel(p),
  ].filter(Boolean)
  return (
    <div className={styles.facts}>
      <p>
        <strong>{words.join('. ')}.</strong>{' '}
        {way.kind === 'open' ? 'Отваря се' : 'Сваля се'}{' '}
        <span className="address">{way.where}</span>.
      </p>
      {p.files && (
        <ul>
          {p.files.map((f) => (
            <li key={f.name}>
              За {f.system} вземи <span className={styles.file}>{f.name}</span>.
              {f.note && ` ${f.note}`}
            </li>
          ))}
        </ul>
      )}
    </div>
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
