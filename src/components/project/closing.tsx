import { domain } from '@/lib/domain'
import type { Project } from '@/lib/project-schema'
import { cn } from '@/lib/utils'

import { Actions } from './actions'
import { projectActions, signIn } from './facts'
import styles from './project.module.css'

// The action again, where the story ends: the project, its address, whether
// you sign in, and the button. Left out when there is nothing to open (the
// header already says why).
export function Closing({ project: p }: { project: Project }) {
  const [action] = projectActions(p)
  if (!action) return null
  const entry = signIn(p)
  const { live, download } = p.links
  return (
    <section
      aria-label={`${action.label} онова за ${p.za}`}
      className={styles.closing}
    >
      <div className={styles.closingText}>
        <p className={styles.closingTitle}>
          <span className={styles.closingPhrase}>онова за</span>{' '}
          <span className={styles.closingNoun}>{p.za}</span>
        </p>
        <p className={styles.closingFacts}>
          {live ? (
            <span className={cn('font-mono', styles.closingHost)}>
              {domain(live)}
            </span>
          ) : (
            download && (
              <span>
                Сваля се от{' '}
                <span className="font-mono">{domain(download)}</span>.
              </span>
            )
          )}
          {entry && <span>{entry.note}</span>}
        </p>
      </div>
      <Actions project={p} size="lg" slot="closing" />
    </section>
  )
}
