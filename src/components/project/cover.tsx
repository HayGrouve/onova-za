import Image from 'next/image'
import { ViewTransition } from 'react'

import { coverTransitionName } from '@/components/project-card/project-card'
import { domain } from '@/lib/domain'
import type { Project, Shot } from '@/lib/project-schema'

import styles from './project.module.css'

// The panel is about 670px wide on desktop and the column on a phone. A
// phone frame is 280px at most; a browser window fills the panel.
const WIDE =
  '(min-width: 1280px) 620px, (min-width: 1024px) 50vw, (min-width: 768px) 80vw, 88vw'
const SIZES: Record<Shot['frame'], string> = {
  phone: '(min-width: 480px) 280px, 56vw',
  browser: WIDE,
  bare: WIDE,
}

// A screenshot in its frame: a plain phone outline, a browser window with
// the project's address, or bare.
export function Framed({
  shot,
  host,
  sizes = SIZES[shot.frame],
  eager = false,
}: {
  shot: Shot
  host?: string
  sizes?: string
  eager?: boolean
}) {
  const image = (
    <Image
      src={shot.src}
      alt={shot.alt}
      sizes={sizes}
      quality={85}
      loading={eager ? 'eager' : undefined}
      fetchPriority={eager ? 'high' : undefined}
      className={styles.image}
    />
  )
  if (shot.frame === 'phone') {
    return (
      <div className={styles.phone}>
        <div className={styles.screen}>{image}</div>
      </div>
    )
  }
  return (
    <div className={styles.browser}>
      {shot.frame === 'browser' && (
        <div className={styles.bar} aria-hidden="true">
          <span className={styles.dots}>
            <span />
            <span />
            <span />
          </span>
          {host && <span className={styles.url}>{host}</span>}
        </div>
      )}
      {image}
    </div>
  )
}

// The one big panel of a project page: a calm wash of the project's hue
// holding its real screenshot. A project with nothing to screenshot gets
// what it does, set large (the same words its card carries in its well, so
// the two still morph into each other). The name pairs it with the cover
// well of this project's ProjectCard.
export function Cover({ project: p }: { project: Project }) {
  return (
    <ViewTransition
      name={coverTransitionName(p.slug)}
      share="morph"
      default="none"
    >
      <div className={styles.cover} data-frame={p.cover?.frame ?? 'none'}>
        {p.cover ? (
          <Framed
            shot={p.cover}
            host={p.links.live && domain(p.links.live)}
            eager
          />
        ) : (
          <p className={styles.typePitch}>{p.pitch}</p>
        )}
      </div>
    </ViewTransition>
  )
}
