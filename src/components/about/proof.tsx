import type { ReactNode } from 'react'

import { FlatScreen } from '@/components/board/flat-screen'
import { Hanging } from '@/components/board/hanging'
import type { Project } from '@/lib/project-schema'

import styles from './about.module.css'

// A project as proof of something said beside it, with a few words under it.
// `hung` on its shape is for the one beside the name; the rest are plain
// screens, all in one size.
export function Proof({
  project,
  sizes,
  hung = false,
  alt,
  as: Tag = 'li',
  id,
  className,
  children,
}: {
  project: Project
  // The width of the screenshot itself.
  sizes: string
  hung?: boolean
  // What the screenshot shows, in the language of the page when that is not
  // Bulgarian.
  alt?: string
  as?: 'li' | 'div'
  id?: string
  className?: string
  children: ReactNode
}) {
  const { cover } = project
  return (
    <Tag
      id={id}
      data-hangs={hung ? '' : undefined}
      className={className ? `${styles.proof} ${className}` : styles.proof}
    >
      {hung ? (
        <Hanging
          project={
            cover && alt ? { ...project, cover: { ...cover, alt } } : project
          }
          sizes={sizes}
          eager
          className={styles.proofHang}
        />
      ) : (
        <FlatScreen project={project} alt={alt} sizes={sizes} />
      )}
      <div className={styles.proofText}>{children}</div>
    </Tag>
  )
}
