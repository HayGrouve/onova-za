import type { CSSProperties } from 'react'

import { Hanging } from '@/components/board/hanging'
import { baseOf, measure } from '@/lib/hanging'
import type { Project } from '@/lib/project-schema'

import styles from './project.module.css'

// The project's own screen, large on its Контур: what the screen on the
// board becomes when you press it. The shape stands on the edge of the plate
// below, and its screen may hang a little over it.
export function Cover({ project: p }: { project: Project }) {
  const { shape, y, w, h } = measure(p)
  // What is under the shape's feet, as a share of the hanging's width.
  const sink = (y + h - baseOf(shape.d)) / w
  return (
    <div
      className={styles.cover}
      data-frame={p.cover?.frame ?? 'none'}
      style={
        {
          '--ratio': Math.round((w / h) * 1000) / 1000,
          '--sink': Math.round(sink * 1000) / 1000,
        } as CSSProperties
      }
    >
      <Hanging
        project={p}
        role="cover"
        eager
        quality={85}
        sizes={
          p.cover?.frame === 'phone'
            ? '(min-width: 64rem) 330px, 50vw'
            : '(min-width: 64rem) 46vw, 72vw'
        }
      />
    </div>
  )
}
