import type { CSSProperties } from 'react'

import { STATUSES } from '@/content/taxonomy'
import { kindOf } from '@/lib/board'
import { measure, phoneCover } from '@/lib/hanging'
import { nameAddsSomething, nameIsClient } from '@/lib/project-facts'
import type { Project } from '@/lib/project-schema'

import styles from './board-item.module.css'
import { Hanging } from './hanging'
import { Noun } from './noun'
import { ProjectActions } from './project-actions'

// How wide the screenshot itself gets in each place, for next/image.
const SIZES = {
  wide: '(min-width: 90rem) 600px, (min-width: 64rem) 44vw, 48vw',
  tall: '(min-width: 90rem) 230px, (min-width: 64rem) 17vw, 26vw',
  bare: '1px',
}

const round = (n: number) => Math.round(n * 1000) / 1000

// Words a stranger needs before pressing "Отвори": that it is not simply
// working, whether it asks for an Акаунт, or needs a computer.
function entry(p: Project) {
  if (p.status !== 'live') return `${STATUSES[p.status].label}.`
  if (p.owner === 'client') return undefined
  if (p.akaunt) return 'С Акаунт.'
  if (p.type === 'desktop') return 'За компютъра.'
  return 'Без Вход.'
}

// A project hanging on the Табло, with its noun and what it does beside it:
// the one way to show a project in a list. It is an <li>, so it goes into a
// <ul>. On a phone the hanging and the words stand side by side; `layout`
// says how they stand on a wide screen. Show one per project on a page: the
// screen's transition name must be unique.
//
// `large` is for the few that a page is about: on a phone too the screen is
// big enough to see what it is. It takes half of the width, the shape runs
// on behind the words, and a project with a capture for a phone hangs that.
export function BoardItem({
  project: p,
  headingLevel: Heading = 'h3',
  layout = kindOf(p) === 'tall' ? 'side' : 'under',
  share,
  large = false,
  sizes,
  className,
}: {
  project: Project
  headingLevel?: 'h2' | 'h3'
  // `stack` is `under` with the words in one column, for a narrow place.
  layout?: 'side' | 'under' | 'stack'
  // Its share of a row on a wide screen, 0 to 1 (lib/board.ts).
  share?: number
  large?: boolean
  sizes?: string
  className?: string
}) {
  const note = entry(p)
  // The client by name, or the product's own name when it has one.
  const { spot, w } = measure(p)
  const phone = large ? phoneCover(p) : undefined
  const small = measure({ ...p, cover: phone ?? p.cover })
  const name = p.client?.name ?? (nameAddsSomething(p) ? p.name : undefined)
  return (
    <li
      // The way back from its page leads here (/#slug), so its screen drops
      // onto its outline where you can see it.
      id={p.slug}
      data-hangs=""
      data-kind={kindOf(p)}
      data-layout={layout}
      data-large={large && small.spot ? '' : undefined}
      // The screen stands at the left edge, so that side stays on the page.
      data-screen-left={spot && spot.x <= 0 ? '' : undefined}
      className={className ? `${styles.item} ${className}` : styles.item}
      style={
        {
          '--share': share,
          // How much of the hanging's width is the screen, and on a phone
          // also how much of it is to the right of the screen.
          '--screen': spot && round(spot.w / w),
          ...(large &&
            small.spot && {
              '--phone-screen': round(small.spot.w / small.w),
              '--phone-rest': round(
                1 - (small.spot.x - small.x + small.spot.w) / small.w,
              ),
            }),
        } as CSSProperties
      }
    >
      <Hanging
        project={p}
        sizes={sizes ?? SIZES[kindOf(p)]}
        phone={phone && { shot: phone, sizes: '48vw' }}
        className={styles.hang}
      />
      <div className={styles.text}>
        <div>
          <Heading>
            <span className="sr-only">онова за </span>
            <Noun za={p.za} className={styles.noun} />
          </Heading>
          {name && (
            <p className={styles.name}>
              {p.client && !nameIsClient(p) ? `${p.name}, ${name}` : name}
            </p>
          )}
        </div>
        <div>
          <p className={styles.pitch}>
            {p.pitch}
            {note && (
              <>
                {' '}
                <span className={styles.note}>{note}</span>
              </>
            )}
          </p>
          <ProjectActions project={p} />
        </div>
      </div>
    </li>
  )
}
