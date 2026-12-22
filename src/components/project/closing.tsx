import type { CSSProperties } from 'react'

import { Noun } from '@/components/board/noun'
import { Silhouette } from '@/components/board/silhouette'
import { buttonVariants } from '@/components/ui/button'
import { mailto, siteRequestMailto } from '@/lib/contact'
import { baseOf } from '@/lib/hanging'
import type { Project } from '@/lib/project-schema'
import { SILHOUETTES, type SilhouetteName } from '@/lib/silhouettes'
import { site } from '@/lib/site'
import { waysIn } from '@/lib/ways-in'

import { Actions } from './actions'
import { signIn } from './facts'
import styles from './project.module.css'

// A shape with its feet on the edge of the footer.
function Standing({ name }: { name: SilhouetteName }) {
  const { h, d } = SILHOUETTES[name]
  const sink = Math.round((1 - baseOf(d) / h) * 1000) / 1000
  return (
    <div
      className={styles.standing}
      style={{ '--sink': sink } as CSSProperties}
    >
      <Silhouette name={name} className="h-full" />
    </div>
  )
}

// The last word where work for others is shown (a client's page, the
// Индекс): a box nobody has named yet, and how to write to me about it.
export function AskForSite({
  heading = 'Искаш нещо подобно?',
}: {
  heading?: string
} = {}) {
  return (
    <section aria-labelledby="podobno" data-flush="" className={styles.closing}>
      <h2 id="podobno" className={styles.ask}>
        {heading}
      </h2>
      <p className={styles.closingText}>
        Разкажи ми накратко с какво се занимаваш и какво искаш хората да правят
        на сайта ти. Ще го обмисля и ще ти върна отговор как бих подходил.
      </p>
      <div className={styles.actions} data-cta="closing">
        <a href={siteRequestMailto} className={buttonVariants({ size: 'lg' })}>
          Искам сайт
        </a>
        <a href={mailto} className={`address ${styles.email}`}>
          {site.author.email}
        </a>
      </div>
      <Standing name="box" />
    </section>
  )
}

// The last word of a project's page, with a shape standing on the footer:
// the action again, or on a client's page yours.
export function Closing({ project: p }: { project: Project }) {
  if (p.owner === 'client') return <AskForSite />
  const [action] = waysIn(p)
  if (!action) return null
  return (
    <section
      aria-label={`${action.label} онова за ${p.za}`}
      data-flush=""
      className={styles.closing}
    >
      <p className={styles.closingTitle}>
        <span className="sr-only">онова за </span>
        <Noun za={p.za} />
      </p>
      <p className={styles.closingText}>{signIn(p)?.note}</p>
      <Actions project={p} size="lg" slot="closing" />
      <Standing name={p.silhouette} />
    </section>
  )
}
