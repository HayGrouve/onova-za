import Image from 'next/image'

import type { Shot } from '@/lib/project-schema'

import styles from './project.module.css'

// One more screen of the project in its true proportions, with what it
// shows written underneath.
export function ShotFigure({ shot }: { shot: Shot }) {
  return (
    <figure className={styles.shot} data-frame={shot.frame}>
      <div className={styles.shotScreen}>
        <Image
          src={shot.src}
          alt={shot.alt}
          sizes={
            shot.frame === 'phone'
              ? '(min-width: 480px) 280px, 70vw'
              : '(min-width: 1024px) 900px, 90vw'
          }
          quality={85}
        />
      </div>
      {shot.caption && (
        <figcaption className={styles.caption}>{shot.caption}</figcaption>
      )}
    </figure>
  )
}
