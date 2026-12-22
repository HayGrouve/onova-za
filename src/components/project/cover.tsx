import type { CSSProperties } from 'react'

import { Hanging } from '@/components/board/hanging'
import { baseOf, measure, phoneCover } from '@/lib/hanging'
import type { Project, Shot } from '@/lib/project-schema'

import styles from './project.module.css'

const round = (n: number) => Math.round(n * 1000) / 1000

// As shares of the width of the hanging.
function shares(p: Project, cover: Shot | undefined, set = '') {
  const { shape, spot, y, w, h } = measure({ ...p, cover })
  const feet = baseOf(shape.d)
  const style: Record<`--${string}`, number> = {
    [`--${set}ratio`]: round(w / h),
    // What is under the shape's feet.
    [`--${set}sink`]: round((y + h - feet) / w),
  }
  if (cover && spot) {
    const { width, height } = cover.src
    const tilt = (Math.abs(spot.tilt) * Math.PI) / 180
    const lowest =
      spot.y + spot.w * ((height / width) * Math.cos(tilt) + Math.sin(tilt) / 2)
    // The screen, and how far under the feet its lowest corner reaches.
    style[`--${set}screen`] = round(spot.w / w)
    style[`--${set}over`] = round(Math.max(0, lowest - feet) / w)
  }
  return style
}

// What project.module.css (.measured) needs to know of the cover, for the
// cover itself and for the plate it hangs over, and of what hangs in its place
// on a phone.
export function coverMeasures(p: Project) {
  const phone = phoneCover(p)
  const { shape } = measure(p)
  return {
    'data-frame': p.cover?.frame ?? 'none',
    'data-phone': phone ? '' : undefined,
    style: {
      ...shares(p, p.cover),
      ...(phone && {
        ...shares(p, phone, 'phone-'),
        // On the shape: the left edge of the screen, and its feet.
        '--phone-nail': `${round((shape.phone.x / shape.w) * 100)}%`,
        '--phone-feet': `${round((baseOf(shape.d) / shape.h) * 100)}%`,
      }),
    } as CSSProperties,
  }
}

// The project's own screen, large on its Контур: what the screen on the
// board becomes when you press it, the same picture on a phone too. The shape
// stands on the edge of the plate below, and its screen may hang a little
// over it.
export function Cover({ project: p }: { project: Project }) {
  const phone = phoneCover(p)
  return (
    <div className={`${styles.measured} ${styles.cover}`} {...coverMeasures(p)}>
      <Hanging
        project={p}
        role="cover"
        eager
        phone={phone && { shot: phone, sizes: '54vw' }}
        sizes={
          p.cover?.frame === 'phone'
            ? '(min-width: 64rem) 330px, (min-width: 40rem) 27vw, 50vw'
            : '(min-width: 64rem) 41vw, (min-width: 40rem) 43vw, 72vw'
        }
      />
    </div>
  )
}
