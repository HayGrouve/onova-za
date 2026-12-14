import { ArrowUpRight, DownloadSimple } from '@phosphor-icons/react/dist/ssr'
import Image from 'next/image'
import Link from 'next/link'
import { type CSSProperties, ViewTransition } from 'react'

import { buttonVariants } from '@/components/ui/button'
import { TYPES } from '@/content/taxonomy'
import { accent } from '@/lib/accent'
import { domain } from '@/lib/domain'
import { paths } from '@/lib/paths'
import type { Project, Shot } from '@/lib/project-schema'

import styles from './project-card.module.css'
import { Status } from './status'

// Cards are about 290px wide on desktop and the column on a phone. A phone
// shot is about half the card; a browser shot runs off its right edge.
const WIDE = '(min-width: 1024px) 460px, (min-width: 768px) 60vw, 130vw'
const SIZES: Record<Shot['frame'], string> = {
  phone: '(min-width: 768px) 170px, 50vw',
  browser: WIDE,
  bare: WIDE,
}

// What you would do with the thing itself: open it where it lives, or
// download it. "Свали" is the one word for a download on the whole site.
// The project page is always the second action.
function primary(p: Project) {
  if (p.links.live)
    return { href: p.links.live, label: 'Отвори', Icon: ArrowUpRight }
  if (p.links.download) {
    return { href: p.links.download, label: 'Свали', Icon: DownloadSimple }
  }
  return undefined
}

// "Онова за кафето" under "онова за кафето" would say it twice.
export const nameAddsSomething = (p: Project) =>
  p.name.toLocaleLowerCase('bg') !== `онова за ${p.za}`

// The name a project page gives its cover, so the card's well can morph into
// it: wrap that cover in
// <ViewTransition name={coverTransitionName(slug)} share="morph" default="none">.
export const coverTransitionName = (slug: string) => `cover-${slug}`

// A project, the same everywhere it is listed: its hue well with the real
// screenshot, "онова за {за}", the status as a word, the address, the pitch
// and two actions that each name the project. It is an <li>, so it goes
// straight into a <ul>. Show one card per project on a page: the cover's
// transition name must be unique.
export function ProjectCard({
  project: p,
  headingLevel: Heading = 'h3',
  className,
  style,
}: {
  project: Project
  headingLevel?: 'h2' | 'h3'
  className?: string
  style?: CSSProperties
}) {
  const action = primary(p)
  const hue = accent(p.hue)
  return (
    <li
      {...hue}
      className={className ? `${styles.card} ${className}` : styles.card}
      style={{ ...hue.style, ...style }}
    >
      <ViewTransition
        name={coverTransitionName(p.slug)}
        share="morph"
        default="none"
      >
        <div className={styles.well}>
          {p.cover ? (
            <div className={styles.shot} data-frame={p.cover.frame}>
              {p.cover.frame === 'browser' && (
                <span className={styles.shotBar} aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </span>
              )}
              <Image
                src={p.cover.src}
                alt={p.cover.alt}
                sizes={SIZES[p.cover.frame]}
              />
            </div>
          ) : (
            // Nothing to screenshot: the well carries what it does, in type,
            // and the body below gives the longer description instead.
            <div className={styles.typeWell}>
              <span className="chip chip-wash">{TYPES[p.type].label}</span>
              <p className={styles.typePitch}>{p.pitch}</p>
            </div>
          )}
        </div>
      </ViewTransition>

      <div className={styles.body}>
        <Heading className={styles.title}>
          <span className={styles.phrase}>онова за</span>{' '}
          <span className={styles.noun}>{p.za}</span>
        </Heading>

        <p className={styles.meta}>
          {nameAddsSomething(p) && (
            <span className={styles.name}>{p.name}</span>
          )}
          {p.client && <span className={styles.name}>За {p.client.name}</span>}
          <Status status={p.status} />
          {p.links.live && (
            <span className={styles.host}>{domain(p.links.live)}</span>
          )}
        </p>

        <p className={styles.pitch}>{p.cover ? p.pitch : p.description}</p>

        <div className={styles.actions}>
          {action && (
            <a href={action.href} className={buttonVariants()}>
              {action.label}
              <span className="sr-only"> онова за {p.za}</span>
              <action.Icon aria-hidden="true" />
            </a>
          )}
          <Link
            href={paths.project(p.slug)}
            className={buttonVariants({ variant: 'secondary' })}
          >
            Повече
            <span className="sr-only"> за онова за {p.za}</span>
          </Link>
        </div>
      </div>
    </li>
  )
}
