import { Screenshot } from '@/components/screenshot'
import { kindOf } from '@/lib/board'
import type { Project } from '@/lib/project-schema'

import styles from './flat-screen.module.css'
import { HungScreen } from './hung-screen'
import { Silhouette } from './silhouette'

// A project's real screenshot, straight and with nothing behind it: how work
// is shown where several projects stand together, so they line up and can be
// compared. All take the same room: a desktop window fills it, a phone's
// screen stands in the middle of it, and with no screenshot the shape does.
//
// The same picture at every width as on the project's page, or it would turn
// into another one in the air (tests/content.test.ts).
export function FlatScreen({
  project: p,
  alt,
  sizes,
}: {
  project: Project
  // In the language of the page, when that is not Bulgarian.
  alt?: string
  // The width of the screenshot itself, for the browser to pick a file.
  sizes: string
}) {
  return (
    <div className={styles.room} data-kind={kindOf(p)}>
      {p.cover ? (
        <HungScreen slug={p.slug} role="board">
          <div className={styles.screen} data-screen="">
            <Screenshot
              src={p.cover.src}
              alt={alt ?? p.cover.alt}
              sizes={sizes}
              decoding="sync"
            />
          </div>
        </HungScreen>
      ) : (
        <Silhouette name={p.silhouette} className={styles.shape} />
      )}
    </div>
  )
}
