import Image from 'next/image'
import type { CSSProperties } from 'react'

import { measure } from '@/lib/hanging'
import type { Project } from '@/lib/project-schema'

import { HungScreen } from './cover-owner'
import styles from './hanging.module.css'

const percent = (n: number) => `${Math.round(n * 1000) / 10}%`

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
  eager?: boolean
  quality?: 75 | 85
  className?: string
}) {
  const { shape, spot, x, y, w, h } = measure(p)
  return (
    <div
      className={className ? `${styles.hanging} ${className}` : styles.hanging}
      style={{ '--ratio': Math.round((w / h) * 1000) / 1000 } as CSSProperties}
    >
      <svg
        viewBox={`${x} ${y} ${w} ${h}`}
        aria-hidden="true"
        focusable="false"
        className={styles.shape}
        data-shape=""
      >
        <path d={shape.d} />
      </svg>
      {p.cover && spot && (
        <div
          className={styles.nail}
          style={
            {
              left: percent((spot.x - x) / w),
              top: percent((spot.y - y) / h),
              width: percent(spot.w / w),
              '--tilt': `${spot.tilt}deg`,
            } as CSSProperties
          }
        >
          <HungScreen slug={p.slug} role={role}>
            <div
              className={styles.screen}
              data-frame={p.cover.frame}
              data-screen=""
            >
              <Image
                src={p.cover.src}
                alt={p.cover.alt}
                sizes={sizes}
                quality={quality}
                loading={eager ? 'eager' : undefined}
                fetchPriority={eager ? 'high' : undefined}
              />
            </div>
          </HungScreen>
        </div>
      )}
    </div>
  )
}
