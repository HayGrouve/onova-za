import type { CSSProperties } from 'react'

import { STATUSES } from '@/content/taxonomy'
import { type Fold, kindOf } from '@/lib/board'
import { baseOf, measure, phoneCover } from '@/lib/hanging'
import { nameAddsSomething, nameIsClient } from '@/lib/project-facts'
import type { Project } from '@/lib/project-schema'

import styles from './board-item.module.css'
import { Hanging } from './hanging'
import { Noun } from './noun'
import { ProjectActions } from './project-actions'

// How wide the screenshot itself gets in each place.
const SIZES = {
  wide: '(min-width: 90rem) 600px, (min-width: 75rem) 44vw, 48vw',
  tall: '(min-width: 90rem) 230px, (min-width: 75rem) 17vw, 26vw',
  bare: '1px',
}

const round = (n: number) => Math.round(n * 1000) / 1000

// As shares of the hanging's width: how far the box goes on under the shape,
// how far a corner of the crooked screen hangs out under the box, and how
// much of the shape shows on either side of the screen.
function measured(p: Project) {
  const { shape, spot, x, y, w, h } = measure(p)
  if (!spot || !p.cover) return { spot, w }
  const foot = y + h
  const lean = (spot.w / 2) * Math.sin((Math.abs(spot.tilt) * Math.PI) / 180)
  const corner =
    spot.y + (spot.w * p.cover.src.height) / p.cover.src.width + lean
  return {
    spot,
    w,
    below: round((foot - baseOf(shape.d)) / w),
    sag: round(Math.max(0, corner - foot) / w),
    left: round((spot.x - x) / w),
    right: round(1 - (spot.x - x + spot.w) / w),
  }
}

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
// says how they stand on a tablet and up. Show one per project on a page: the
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
  fold,
  large = false,
  sizes,
  className,
}: {
  project: Project
  headingLevel?: 'h2' | 'h3'
  // `stack` is `under` with the words in one column, for a narrow place.
  // `tuck`: beside a tall screen and under its shape, for one that hangs at
  // the left edge of a wide shape.
  layout?: 'side' | 'tuck' | 'under' | 'stack'
  // Its share of a row on a wide screen, 0 to 1 (lib/board.ts).
  share?: number
  // Its place among two columns, on a narrower one.
  fold?: Fold
  large?: boolean
  sizes?: string
  className?: string
}) {
  const note = entry(p)
  // The client by name, or the product's own name when it has one.
  const { spot, w, below, sag, left, right } = measured(p)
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
      // On a phone: is it a phone's screen or a wide one?
      data-large={
        large && small.spot ? kindOf({ cover: phone ?? p.cover }) : undefined
      }
      data-at={fold?.at}
      // The screen stands at the left edge, so that side stays on the page.
      data-screen-left={spot && spot.x <= 0 ? '' : undefined}
      className={className ? `${styles.item} ${className}` : styles.item}
      style={
        {
          '--share': share,
          // How much of the hanging's width is the screen, and on a phone
          // also how much of it is to the right of the screen.
          '--screen': spot && round(spot.w / w),
          '--below': below,
          '--sag': sag,
          '--left': left,
          '--right': right,
          ...(fold && {
            '--row': `${fold.row} / span ${fold.rows}`,
            '--narrow': `${fold.narrow.from} / span ${fold.narrow.span}`,
            '--roomy': `${fold.roomy.from} / span ${fold.roomy.span}`,
          }),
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
            <Noun za={p.za} tight={large} className={styles.noun} />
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
