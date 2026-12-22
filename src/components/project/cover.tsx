import type { CSSProperties } from 'react'

import { Hanging } from '@/components/board/hanging'
import { baseOf, measure } from '@/lib/hanging'
import type { Project } from '@/lib/project-schema'

import styles from './project.module.css'

const round = (n: number) => Math.round(n * 1000) / 1000

// What project.module.css (.measured) needs to know of the cover, for the
// cover itself and for the plate it hangs over. All are shares of the width
// of the hanging.
export function coverMeasures(p: Project) {
  const { shape, spot, y, w, h } = measure(p)
  const feet = baseOf(shape.d)
  const style: Record<`--${string}`, number> = {
    '--ratio': round(w / h),
    // What is under the shape's feet.
    '--sink': round((y + h - feet) / w),
  }
  if (p.cover && spot) {
    const { width, height } = p.cover.src
    const tilt = (Math.abs(spot.tilt) * Math.PI) / 180
    const lowest =
      spot.y + spot.w * ((height / width) * Math.cos(tilt) + Math.sin(tilt) / 2)
    // The screen, and how far under the feet its lowest corner reaches.
    style['--screen'] = round(spot.w / w)
    style['--over'] = round(Math.max(0, lowest - feet) / w)
  }
  return {
    'data-frame': p.cover?.frame ?? 'none',
    style: style as CSSProperties,
  }
}

// The project's own screen, large on its Контур: what the screen on the
// board becomes when you press it. The shape stands on the edge of the plate
// below, and its screen may hang a little over it.
export function Cover({ project: p }: { project: Project }) {
  return (
    <div className={`${styles.measured} ${styles.cover}`} {...coverMeasures(p)}>
      <Hanging
        project={p}
        role="cover"
        eager
        sizes={
          p.cover?.frame === 'phone'
            ? '(min-width: 64rem) 330px, (min-width: 40rem) 27vw, 50vw'
            : '(min-width: 64rem) 41vw, (min-width: 40rem) 43vw, 72vw'
        }
      />
    </div>
  )
}
