import type { CSSProperties } from 'react'

import { Screenshot } from '@/components/screenshot'
import { measure } from '@/lib/hanging'
import type { Project, Shot } from '@/lib/project-schema'

import { HungScreen } from './cover-owner'
import styles from './hanging.module.css'
import { Nail } from './nail'
import { Silhouette } from './silhouette'

const percent = (n: number) => `${Math.round(n * 1000) / 10}%`

// Where the shape and the screen stand in the box they share, as custom
// properties for hanging.module.css.
function place(p: Project, cover: Shot | undefined, set = '') {
  const { shape, spot, x, y, w, h } = measure({ ...p, cover })
  return {
    [`--${set}ratio`]: Math.round((w / h) * 1000) / 1000,
    [`--${set}shape-x`]: percent(-x / w),
    [`--${set}shape-y`]: percent(-y / h),
    [`--${set}shape-w`]: percent(shape.w / w),
    ...(spot && {
      [`--${set}x`]: percent((spot.x - x) / w),
      [`--${set}y`]: percent((spot.y - y) / h),
      [`--${set}w`]: percent(spot.w / w),
      [`--${set}tilt`]: `${spot.tilt}deg`,
    }),
  } as CSSProperties
}

// A project on the Табло: its real screenshot, in its true proportions,
// hung a little crooked on its painted Контур. Without a screenshot the
// outline stays empty, and that is how it should look.
//
// Give it a width; the height follows. Anything around it with [data-hangs]
// makes the screen swing on its nail when you point at that thing.
export function Hanging({
  project: p,
  sizes,
  role = 'board',
  phone,
  eager = false,
  className,
}: {
  project: Project
  // The width of the screenshot itself, for the browser to pick a file.
  sizes: string
  // Where this one stands, for the lift from the board to a project's page:
  // `board` in a list, `stage` on the hero, `cover` on the project's page.
  role?: 'board' | 'stage' | 'cover'
  // What hangs in place of the cover on a phone, and how wide it gets.
  phone?: { shot: Shot; sizes: string }
  eager?: boolean
  className?: string
}) {
  const { cover } = p
  return (
    <div
      className={className ? `${styles.hanging} ${className}` : styles.hanging}
      data-both={phone ? '' : undefined}
      style={
        phone
          ? { ...place(p, cover, 'wide-'), ...place(p, phone.shot, 'phone-') }
          : place(p, cover)
      }
    >
      <Silhouette name={p.silhouette} className={styles.shape} />
      {cover && (
        <Nail className={styles.nail}>
          <HungScreen slug={p.slug} role={role}>
            <div
              className={styles.screen}
              data-frame={cover.frame}
              data-screen=""
            >
              {/* Of two, only the one that shows is loaded. */}
              <Screenshot
                src={cover.src}
                alt={cover.alt}
                sizes={sizes}
                eager={eager}
                decoding="sync"
                only={phone && 'wide'}
                className={phone && styles.onWide}
              />
              {phone && (
                <Screenshot
                  src={phone.shot.src}
                  alt={phone.shot.alt}
                  sizes={phone.sizes}
                  eager={eager}
                  decoding="sync"
                  only="phone"
                  className={styles.onPhone}
                />
              )}
            </div>
          </HungScreen>
        </Nail>
      )}
    </div>
  )
}
