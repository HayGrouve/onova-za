import Image from 'next/image'

import type { Shot } from '@/lib/project-schema'

import styles from './project.module.css'
import { screenRows } from './screen-rows'

const SIZES = {
  phone: ['(min-width: 64rem) 25vw, 70vw', '(min-width: 64rem) 21vw, 56vw'],
  window: ['(min-width: 64rem) 66vw, 92vw', '(min-width: 64rem) 54vw, 92vw'],
}

// The screens after the cover, in their true proportions, straight on the
// board so they can be read. One is always the big one, and each has its
// caption beside it, in the room the others leave.
export function Screens({ screens }: { screens: readonly Shot[] }) {
  if (screens.length === 0) return null
  const rows = screenRows(screens)
  return (
    <section aria-label="Екрани" className={styles.screens}>
      {rows.map((row) => {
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
                    <Image
                      src={shot.src}
                      alt={shot.alt}
                      sizes={SIZES[phones ? 'phone' : 'window'][small ? 1 : 0]}
                      quality={85}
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
      })}
    </section>
  )
}
