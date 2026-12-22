import {
  CaretLeftIcon,
  CaretRightIcon,
  PushPinSimpleIcon,
} from '@phosphor-icons/react'
import {
  type CSSProperties,
  type KeyboardEvent,
  type RefObject,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'

import { Button } from '@/components/ui/button'
import type { DrawerGroup, DrawerItem } from '@/lib/app-drawer'
import { COLUMNS, layCells, moved, step, stepSlot } from '@/lib/drawer-grid'

import drawer from './app-drawer.module.css'
import styles from './arrange.module.css'
import { ProjectIcon } from './project-icon'
import { useFlip } from './use-flip'
import { useTileDrag } from './use-tile-drag'

const HINT = 'app-drawer-arrange-hint'

// Подреди: the same grid, but its projects are pinned, unpinned and moved
// instead of opened.
//
// Pressing a project pins it and lifts it; pressing a pinned one lifts it.
// What is lifted moves with the arrow keys or with the two buttons at the
// bottom, so nothing needs a drag (WCAG 2.5.7), and Escape puts it back where
// it was. Dragging does all of it in one go. A pinned project leaves its
// outline at home, so the rest of the grid stays still.
export function Arrange({
  groups,
  pins: saved,
  escapeRef,
  doneRef,
  onPins,
}: {
  groups: readonly DrawerGroup[]
  pins: readonly string[]
  // Escape comes here first; it answers whether it was needed.
  escapeRef: RefObject<(() => boolean) | null>
  // Готово, in the header: where the focus starts.
  doneRef: RefObject<HTMLButtonElement | null>
  onPins: (pins: string[]) => void
}) {
  const all = groups.flatMap((group) => group.items)
  const bySlug = new Map(all.map((item) => [item.slug, item]))
  // A project that is gone has no place here, and is dropped with the next
  // change.
  const pins = saved.filter((slug) => bySlug.has(slug))

  const [lifted, setLifted] = useState<{
    slug: string
    // The order Escape goes back to.
    before: string[]
  } | null>(null)
  const [said, setSaid] = useState('')

  const rootRef = useRef<HTMLDivElement>(null)
  const pinsRef = useRef<HTMLUListElement>(null)
  const ghostRef = useRef<HTMLDivElement>(null)
  // A project that changes groups is drawn anew; the focus goes with it.
  const focusNext = useRef<string | null>(null)
  const mark = useFlip(rootRef)

  const name = (slug: string) => `Онова за ${bySlug.get(slug)?.za}`
  const place = (list: readonly string[], slug: string) =>
    `място ${list.indexOf(slug) + 1} от ${list.length}`

  function commit(next: string[], from?: { slug: string; rect: DOMRect }) {
    mark(from)
    onPins(next)
  }

  function pin(slug: string, at = pins.length, rect?: DOMRect) {
    const next = [...pins.slice(0, at), slug, ...pins.slice(at)]
    focusNext.current = slug
    commit(next, rect && { slug, rect })
    setLifted({ slug, before: next })
    setSaid(`${name(slug)} е закачено, ${place(next, slug)}.`)
  }

  function unpin(slug: string, rect?: DOMRect) {
    focusNext.current = slug
    commit(
      pins.filter((s) => s !== slug),
      rect && { slug, rect },
    )
    setLifted(null)
    setSaid(`${name(slug)} е откачено и е пак на своето място.`)
  }

  function move(slug: string, to: number, rect?: DOMRect) {
    const from = pins.indexOf(slug)
    const next = moved(pins, from, to)
    commit(next, rect && { slug, rect })
    setSaid(
      from === to
        ? `${name(slug)} остава, ${place(next, slug)}.`
        : `${name(slug)}: ${place(next, slug)}.`,
    )
  }

  function lift(slug: string) {
    setLifted({ slug, before: pins })
    setSaid(
      `${name(slug)} е вдигнато, ${place(pins, slug)}. Стрелките го местят, Enter го оставя, Escape го връща.`,
    )
  }

  function putDown(slug: string) {
    setLifted(null)
    setSaid(`${name(slug)} е оставено, ${place(pins, slug)}.`)
  }

  function press(slug: string) {
    if (!pins.includes(slug)) pin(slug)
    else if (lifted?.slug === slug) putDown(slug)
    else lift(slug)
  }

  const { drag, cancel, handlers } = useTileDrag({
    scrollRef: rootRef,
    pinsRef,
    ghostRef,
    pins,
    onLift: (slug) =>
      setLifted(pins.includes(slug) ? { slug, before: pins } : null),
    onDrop(slug, over, rect) {
      const pinned = pins.includes(slug)
      if (pinned && over === null) unpin(slug, rect)
      else if (pinned && over !== null) move(slug, over, rect)
      else if (over !== null) pin(slug, over, rect)
      else mark({ slug, rect })
    },
  })

  useImperativeHandle(escapeRef, () => () => {
    if (cancel()) return true
    if (!lifted) return false
    if (lifted.before.join() !== pins.join()) commit(lifted.before)
    setLifted(null)
    setSaid(
      `${name(lifted.slug)} е върнато, ${place(lifted.before, lifted.slug)}.`,
    )
    return true
  })

  useEffect(() => doneRef.current?.focus({ preventScroll: true }), [doneRef])

  useLayoutEffect(() => {
    const slug = focusNext.current
    if (!slug) return
    focusNext.current = null
    rootRef.current
      ?.querySelector<HTMLElement>(`[data-tile="${slug}"]`)
      ?.focus({ preventScroll: true })
  })

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.ctrlKey || e.metaKey || e.altKey || drag) return
    const slug =
      e.target instanceof HTMLElement ? e.target.dataset.tile : undefined
    if (!slug) return
    if (lifted?.slug === slug) {
      const from = pins.indexOf(slug)
      const to = stepSlot(from, pins.length, e.key)
      if (to === undefined) return
      e.preventDefault()
      move(slug, to)
      return
    }
    const cells = layCells([
      pins,
      ...groups.map((group) =>
        group.items.map((item) =>
          pins.includes(item.slug) ? null : item.slug,
        ),
      ),
    ])
    const to = step(
      cells,
      cells.findIndex((cell) => cell.value === slug),
      e.key,
    )
    if (to === undefined) return
    e.preventDefault()
    rootRef.current
      ?.querySelector<HTMLElement>(`[data-tile="${cells[to].value}"]`)
      ?.focus()
  }

  // While something is dragged the pins make room for it: where each of the
  // places stands now, as a count.
  const source = drag ? pins.indexOf(drag.slug) : -1
  const slotOf = (n: number) => {
    if (!drag) return n
    const { over } = drag
    if (n === source || n === pins.length) return over ?? n
    const without = source >= 0 && n > source ? n - 1 : n
    return over !== null && without >= over ? without + 1 : without
  }
  const shift = (n: number) => {
    const to = slotOf(n)
    return {
      '--dc': (to % COLUMNS) - (n % COLUMNS),
      '--dr': Math.floor(to / COLUMNS) - Math.floor(n / COLUMNS),
    } as CSSProperties
  }

  const tile = (item: DrawerItem) => {
    const pinned = pins.includes(item.slug)
    const isLifted = lifted?.slug === item.slug
    return (
      <button
        type="button"
        data-tile={item.slug}
        data-pinned={pinned ? '' : undefined}
        data-lifted={isLifted ? '' : undefined}
        data-away={drag?.slug === item.slug ? '' : undefined}
        className={`${drawer.app} ${styles.tile}`}
        aria-label={
          pinned
            ? `Премести онова за ${item.za}, ${place(pins, item.slug)}`
            : `Закачи онова за ${item.za}`
        }
        aria-pressed={pinned ? isLifted : undefined}
        aria-describedby={HINT}
        onClick={() => press(item.slug)}
      >
        <Face item={item} pinned={pinned} />
      </button>
    )
  }

  const held = drag ? bySlug.get(drag.slug) : undefined
  const chosen = lifted ? bySlug.get(lifted.slug) : undefined
  const chosenAt = lifted ? pins.indexOf(lifted.slug) : -1
  // Every project pinned leaves no free place to show.
  const room = pins.length < all.length

  return (
    <>
      <div
        ref={rootRef}
        id="app-drawer-body"
        className={`${drawer.body} ${styles.body}`}
        data-dragging={drag ? '' : undefined}
        onKeyDown={onKeyDown}
        {...handlers}
      >
        <section aria-labelledby="app-drawer-pins">
          <div className={drawer.groupHead}>
            <h3 id="app-drawer-pins" className={drawer.groupTitle}>
              Закачени
            </h3>
          </div>
          <ul ref={pinsRef} className={`${drawer.grid} ${styles.pins}`}>
            {pins.map((slug, n) => {
              const item = bySlug.get(slug)
              return (
                item && (
                  <li key={slug} className={styles.place} style={shift(n)}>
                    {tile(item)}
                    {drag?.slug === slug && <Outline />}
                  </li>
                )
              )
            })}
            {room && (
              <li
                key="room"
                aria-hidden="true"
                className={styles.place}
                style={shift(pins.length)}
              >
                <Outline />
              </li>
            )}
          </ul>
        </section>
        {groups.map((group) => (
          <section key={group.id} aria-labelledby={`app-drawer-${group.id}`}>
            <h3 id={`app-drawer-${group.id}`} className={drawer.groupTitle}>
              {group.title}
            </h3>
            <ul className={drawer.grid}>
              {group.items.map((item) =>
                pins.includes(item.slug) ? (
                  <li
                    key={item.slug}
                    aria-hidden="true"
                    className={styles.home}
                    data-back={
                      drag?.slug === item.slug && drag.over === null
                        ? ''
                        : undefined
                    }
                  >
                    <Outline />
                  </li>
                ) : (
                  <li key={item.slug} className={styles.home}>
                    {tile(item)}
                    {drag?.slug === item.slug && <Outline />}
                  </li>
                ),
              )}
            </ul>
          </section>
        ))}
      </div>

      <div className={styles.bar}>
        {/* It keeps its room while the tools stand over it, so the sheet
            does not change its height under your finger. */}
        <p
          id={HINT}
          className={styles.hint}
          data-away={chosen ? '' : undefined}
        >
          Натисни проект, за да го закачиш. Натисни закачен, за да го преместиш
          или откачиш.
          <span className={styles.forKeys}>
            {' '}
            Можеш да местиш и със стрелките.
          </span>
          <span className={styles.forTouch}>
            {' '}
            Можеш и да влачиш проектите, а ако не е закачен, първо задръж.
          </span>
        </p>
        {chosen && lifted && (
          <div
            className={styles.tools}
            role="group"
            aria-label={`Онова за ${chosen.za}`}
          >
            <span className={styles.chosen}>{chosen.za}</span>
            <div className={styles.moves}>
              <Button
                variant="secondary"
                size="icon"
                className={styles.tool}
                aria-label={`Премести онова за ${chosen.za} по-напред`}
                aria-disabled={chosenAt <= 0}
                onClick={() => chosenAt > 0 && move(lifted.slug, chosenAt - 1)}
              >
                <CaretLeftIcon weight="bold" aria-hidden="true" />
              </Button>
              <Button
                variant="secondary"
                size="icon"
                className={styles.tool}
                aria-label={`Премести онова за ${chosen.za} по-назад`}
                aria-disabled={chosenAt >= pins.length - 1}
                onClick={() =>
                  chosenAt < pins.length - 1 && move(lifted.slug, chosenAt + 1)
                }
              >
                <CaretRightIcon weight="bold" aria-hidden="true" />
              </Button>
              <Button
                variant="secondary"
                className={styles.tool}
                aria-label={`Откачи онова за ${chosen.za}`}
                onClick={() => unpin(lifted.slug)}
              >
                Откачи
              </Button>
            </div>
          </div>
        )}
      </div>

      {held && drag && (
        <div
          ref={ghostRef}
          aria-hidden="true"
          className={`${drawer.app} ${styles.ghost}`}
          style={{ left: drag.left, top: drag.top, width: drag.width }}
        >
          <Face item={held} pinned />
        </div>
      )}

      <p role="status" className="sr-only">
        {said}
      </p>
    </>
  )
}

function Face({ item, pinned }: { item: DrawerItem; pinned: boolean }) {
  return (
    <>
      <span className={drawer.iconWrap}>
        <ProjectIcon silhouette={item.silhouette} hue={item.hue} />
        {!pinned && (
          <span className={styles.pin} aria-hidden="true">
            <PushPinSimpleIcon weight="bold" />
          </span>
        )}
      </span>
      <span className={drawer.label}>{item.za}</span>
    </>
  )
}

// The shape a project leaves, or would fill.
const Outline = () => <span className={styles.outline} aria-hidden="true" />
