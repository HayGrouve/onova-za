import Image from 'next/image'
import type { CSSProperties } from 'react'

import { measure } from '@/lib/hanging'
import type { Project, Shot } from '@/lib/project-schema'

import { HungScreen } from './cover-owner'
import styles from './hanging.module.css'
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

// The file and its size, without the blurred preview that a static import
// carries and nothing here shows.
const file = ({ src: { src, width, height } }: Shot) => ({ src, width, height })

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
  quality = 75,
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
  quality?: 75 | 85
  className?: string
}) {
  const { cover } = p
  const image = {
    quality,
    // Drawn together with the page around it: a picture still being decoded
    // would leave its outline empty for a frame when it lands there.
    decoding: 'sync',
    loading: eager ? 'eager' : undefined,
    fetchPriority: eager ? 'high' : undefined,
  } as const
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
        <div className={styles.nail}>
          <HungScreen slug={p.slug} role={role}>
            <div
              className={styles.screen}
              data-frame={cover.frame}
              data-screen=""
            >
              {/* Of two, only the one that shows is loaded. */}
              <Image
                {...image}
                {...file(cover)}
                alt={cover.alt}
                sizes={sizes}
                className={phone && styles.onWide}
              />
              {phone && (
                <Image
                  {...image}
                  {...file(phone.shot)}
                  alt={phone.shot.alt}
                  sizes={phone.sizes}
                  className={styles.onPhone}
                />
              )}
            </div>
          </HungScreen>
        </div>
      )}
    </div>
  )
}
