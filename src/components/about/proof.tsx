import type { ReactNode } from 'react'

import { Hanging } from '@/components/board/hanging'
import { phoneCover } from '@/lib/hanging'
import type { Project } from '@/lib/project-schema'

import styles from './about.module.css'

// A project hung as proof of something said beside it: the screen on its
// shape, and a few words under it.
export function Proof({
  project,
  sizes,
  eager,
  alt,
  as: Tag = 'li',
  id,
  className,
  children,
}: {
  project: Project
  // The width of the screenshot itself.
  sizes: string
  eager?: boolean
  // What the screenshot shows, and the one that hangs in its place on a
  // phone, in the language of the page when that is not Bulgarian.
  alt?: { cover?: string; onPhone?: string }
  as?: 'li' | 'div'
  id?: string
  className?: string
  children: ReactNode
}) {
  const { cover } = project
  const phone = phoneCover(project)
  return (
    <Tag
      id={id}
      data-hangs=""
      className={className ? `${styles.proof} ${className}` : styles.proof}
    >
      <Hanging
        project={
          cover && alt?.cover
            ? { ...project, cover: { ...cover, alt: alt.cover } }
            : project
        }
        phone={
          phone && {
            shot: { ...phone, alt: alt?.onPhone ?? phone.alt },
            sizes: '40vw',
          }
        }
        sizes={sizes}
        eager={eager}
        className={styles.proofHang}
      />
      <div className={styles.proofText}>{children}</div>
    </Tag>
  )
}
