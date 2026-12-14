import { buttonVariants } from '@/components/ui/button'
import { domain } from '@/lib/domain'
import type { Project } from '@/lib/project-schema'

import { noLinkReason, projectActions } from './facts'
import styles from './project.module.css'

// The project's own actions: "Отвори" where it lives, or "Свали". Only links
// that exist; when there is nothing to open, it says why instead of showing
// a dead button. They leave the hub in the same tab: the arrow, the address
// beside them and the screen reader text all say where to.
export function Actions({
  project: p,
  size,
  slot,
  note = false,
  single = false,
}: {
  project: Project
  size?: 'default' | 'lg'
  // Which copy this is, for the sticky bar to watch (see sticky-cta.tsx).
  slot?: 'hero' | 'closing'
  // Name the site a download comes from, when no address is shown nearby.
  note?: boolean
  // Only the first action, where there is room for one button.
  single?: boolean
}) {
  const actions = projectActions(p).slice(0, single ? 1 : undefined)
  if (actions.length === 0) {
    return <p className={styles.noLink}>{noLinkReason(p)}</p>
  }
  const { download } = p.links
  return (
    <div className={styles.actions} data-cta={slot}>
      {actions.map(({ href, label, where, Icon }, i) => (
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
          <Icon weight="bold" aria-hidden="true" />
        </a>
      ))}
      {note && download && !p.links.live && (
        <span className={styles.from}>
          от <span className="font-mono">{domain(download)}</span>
        </span>
      )}
    </div>
  )
}
