import type { ReactNode } from 'react'

import { Hanging } from '@/components/board/hanging'
import type { Project } from '@/lib/project-schema'

import styles from './about.module.css'

// A project hung as proof of something said beside it: the screen on its
// shape, and a few words under it.
export function Proof({
  project,
  sizes,
  eager,
  as: Tag = 'li',
  className,
  children,
}: {
  project: Project
  // The width of the screenshot itself.
  sizes: string
  eager?: boolean
  as?: 'li' | 'div'
  className?: string
  children: ReactNode
}) {
  return (
    <Tag
      data-hangs=""
      className={className ? `${styles.proof} ${className}` : styles.proof}
    >
      <Hanging
        project={project}
        sizes={sizes}
        eager={eager}
        quality={eager ? 85 : 75}
        className={styles.proofHang}
      />
      <div className={styles.proofText}>{children}</div>
    </Tag>
  )
}
