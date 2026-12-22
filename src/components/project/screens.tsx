import { Screenshot } from '@/components/screenshot'
import { phoneCover } from '@/lib/hanging'
import type { Project, Shot } from '@/lib/project-schema'

import styles from './project.module.css'
import { screenRows } from './screen-rows'

const SIZES = {
  phone: [
    '(min-width: 64rem) 25vw, (min-width: 40rem) 42vw, 70vw',
    '(min-width: 64rem) 21vw, (min-width: 40rem) 34vw, 56vw',
  ],
  window: ['(min-width: 40rem) 66vw, 92vw', '(min-width: 40rem) 57vw, 92vw'],
}

// The screens after the cover, in their true proportions, straight on the
// board so they can be read. One is always the big one, and each has its
// caption beside it, in the room the others leave. A window with a phone's
// shot of the same page (`onPhone`) gives way to it on a phone; the one not
// shown is never downloaded. On a phone the one that hangs as the cover is
// not here again.
export function Screens({ project: p }: { project: Project }) {
  const { screens } = p
  if (screens.length === 0) return null
  const hung = phoneCover(p)?.src
  const narrow = screens
    .map(({ onPhone, ...shot }) =>
      onPhone ? { ...onPhone, frame: 'phone' as const } : shot,
    )
    .filter((shot) => shot.src !== hung)
  const same = screens.every((shot, i) => shot.src === narrow[i]?.src)
  return (
    <section aria-label="Екрани" className={styles.screens}>
      {same ? (
        <Rows screens={screens} />
      ) : (
        <>
          <div className={styles.onWide}>
            <Rows screens={screens} />
          </div>
          <div className={styles.onPhone}>
            <Rows screens={narrow} />
          </div>
        </>
      )}
      {p.sampleScreens && (
        <p className={styles.caption}>Екраните са с пробни данни.</p>
      )}
    </section>
  )
}

function Rows({ screens }: { screens: readonly Shot[] }) {
  const rows = screenRows(screens)
  return rows.map((row) => {
    const phones = row[0].frame === 'phone'
    return (
      <div
        key={row[0].alt}
        className={phones ? styles.phones : styles.window}
        data-count={row.length}
      >
        {row.map((shot, i) => {
          const small = phones ? i > 0 : row !== rows[0]
          return (
            <figure key={shot.alt} className={styles.shot}>
              <div className={styles.shotScreen}>
                <Screenshot
                  src={shot.src}
                  alt={shot.alt}
                  sizes={SIZES[phones ? 'phone' : 'window'][small ? 1 : 0]}
                />
              </div>
              {shot.caption && (
                <figcaption className={styles.caption}>
                  {shot.caption}
                </figcaption>
              )}
            </figure>
          )
        })}
      </div>
    )
  })
}
