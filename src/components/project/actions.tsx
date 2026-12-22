import { buttonVariants } from '@/components/ui/button'
import { STATUSES } from '@/content/taxonomy'
import type { Project } from '@/lib/project-schema'
import { waysIn } from '@/lib/ways-in'

import { noLinkReason } from './facts'
import styles from './project.module.css'

// The project's own actions: "Отвори" where it lives, or "Свали". Only links
// that exist; when there is nothing to open, it says why instead of showing
// a dead button. They leave the hub in the same tab: the address beside them
// and the screen reader text both say where to.
export function Actions({
  project: p,
  size,
  slot,
  single = false,
}: {
  project: Project
  size?: 'default' | 'lg'
  // Which copy this is, for the sticky bar to watch (see sticky-cta.tsx).
  slot?: 'hero' | 'closing'
  // Only the first action, where there is room for one button.
  single?: boolean
}) {
  const actions = waysIn(p).slice(0, single ? 1 : undefined)
  return (
    <div className={styles.actions} data-cta={slot}>
      {actions.map(({ href, label, where }, i) => (
        <a
          key={href}
          href={href}
          className={buttonVariants({
            variant: i === 0 ? 'primary' : 'secondary',
            size,
          })}
        >
          {label}
          <span className="sr-only">
            {' '}
            онова за {p.za} {where}
          </span>
        </a>
      ))}
      {actions.length === 0 && (
        <p className={styles.noLink}>
          {p.status === 'building' && `${STATUSES.building.label}. `}
          {noLinkReason(p)}
        </p>
      )}
    </div>
  )
}
