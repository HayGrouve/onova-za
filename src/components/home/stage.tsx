'use client'

import type { Route } from 'next'
import {
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  createContext,
  use,
  useEffect,
  useRef,
  useState,
} from 'react'

import { StageLink } from '@/components/board/cover-owner'
import type { Kind } from '@/lib/board'

import styles from './hero.module.css'

// How the hero was left: which project hangs there. Coming back to the home
// page finds it already hung, with no opening. Set only in the browser, so
// the server HTML always holds the opening, and gone with the next full load:
// nothing is stored.
let left: string | undefined

// Which project hangs on the hero's outline. The server HTML hangs the
// first one, and CSS plays its drop once. After that nothing moves until you
// pick a shape from the rack: no timer, no autoplay.
type State = {
  active: number
  // The one that has just been taken down, while it leaves.
  leaving: number | null
  // What is moving: the opening, a pick, or nothing. Only while it says so
  // does a screen drop, so nothing else that happens to it (being handed the
  // name for a page change, coming back) plays the drop again.
  play: 'opening' | 'pick' | null
  settle: () => void
  count: number
  // The hangings that are in the page. A first visit loads one screenshot;
  // another is fetched when you reach for its shape.
  ready: readonly number[]
  prepare: (i: number) => void
  hang: (i: number) => void
}

const StageContext = createContext<State | null>(null)

function useStage() {
  const state = use(StageContext)
  if (!state) throw new Error('Stage parts must sit inside <StageProvider>')
  return state
}

export function StageProvider({
  slugs,
  children,
}: {
  slugs: readonly string[]
  children: ReactNode
}) {
  const count = slugs.length
  const [active, setActive] = useState(() =>
    left === undefined ? 0 : Math.max(0, slugs.indexOf(left)),
  )
  const [leaving, setLeaving] = useState<number | null>(null)
  const [play, setPlay] = useState<State['play']>(() =>
    left === undefined ? 'opening' : null,
  )
  const [ready, setReady] = useState<readonly number[]>([active])
  const slug = slugs[active]
  useEffect(() => {
    left = slug
  }, [slug])

  const prepare = (i: number) =>
    setReady((list) => (list.includes(i) ? list : [...list, i]))
  const settle = () => {
    setPlay(null)
    setLeaving(null)
  }
  const hang = (i: number) => {
    if (i === active) return
    prepare(i)
    setLeaving(active)
    setPlay('pick')
    setActive(i)
  }
  return (
    <StageContext
      value={{ active, leaving, play, settle, count, ready, prepare, hang }}
    >
      {children}
    </StageContext>
  )
}

const TAB = (slug: string) => `hang-${slug}`
const PANEL = 'hero-stage'

// The noun in the blank. It is drawn from data-word, never written as text,
// so the heading does not gain a word that changes. Keyed, so each new one
// springs open to the width of the blank.
export function HungNoun({
  words,
}: {
  words: readonly { za: string; style: CSSProperties }[]
}) {
  const { active, play, settle } = useStage()
  const word = words[active]
  if (!word) return null
  return (
    <span
      key={word.za}
      className={styles.noun}
      data-word={word.za}
      data-play={play ?? undefined}
      style={word.style}
      // The last thing to move.
      onAnimationEnd={settle}
    />
  )
}

export function Stage({
  items,
}: {
  items: readonly {
    slug: string
    za: string
    kind: Kind
    // The same, of what hangs on a phone.
    kindOnPhone: Kind
    href: Route
    hanging: ReactNode
  }[]
}) {
  const { active, leaving, play, settle, count, ready } = useStage()
  const current = items[active]
  if (!current) return null
  return (
    <div
      id={PANEL}
      className={styles.stage}
      role={count > 1 ? 'tabpanel' : undefined}
      aria-labelledby={count > 1 ? TAB(current.slug) : undefined}
      data-hangs=""
    >
      {items.map((item, i) =>
        ready.includes(i) ? (
          <div
            key={item.slug}
            className={styles.slot}
            data-kind={item.kind}
            data-on-phone={item.kindOnPhone}
            data-state={
              i === active ? 'hung' : i === leaving ? 'leaving' : 'away'
            }
            data-play={(i === active && play) || undefined}
          >
            {item.hanging}
          </div>
        ) : null,
      )}
      <StageLink
        slug={current.slug}
        href={current.href}
        className={styles.stageLink}
        // Whatever is still moving is where it was going: the page change
        // lifts it from there.
        onLift={settle}
      >
        <span className="sr-only">Повече за онова за {current.za}</span>
      </StageLink>
    </div>
  )
}

// The rack: the shapes with no names. Pick one and its name turns up in the
// blank. Tabs, so one Tab stop and then the arrow keys.
export function Rack({
  items,
}: {
  items: readonly { slug: string; za: string; shape: ReactNode }[]
}) {
  const { active, count, prepare, hang } = useStage()
  const rack = useRef<HTMLDivElement>(null)
  if (count < 2) return null

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const to = {
      ArrowRight: (i + 1) % count,
      ArrowDown: (i + 1) % count,
      ArrowLeft: (i - 1 + count) % count,
      ArrowUp: (i - 1 + count) % count,
      Home: 0,
      End: count - 1,
    }[e.key]
    if (to === undefined) return
    e.preventDefault()
    hang(to)
    const tab = rack.current?.children[to]
    if (tab instanceof HTMLElement) tab.focus()
  }

  return (
    <div
      ref={rack}
      className={styles.rack}
      role="tablist"
      aria-label="Закачи друго"
    >
      {items.map((item, i) => (
        <button
          key={item.slug}
          type="button"
          role="tab"
          id={TAB(item.slug)}
          aria-selected={i === active}
          aria-controls={PANEL}
          aria-label={`онова за ${item.za}`}
          tabIndex={i === active ? 0 : -1}
          className={styles.peg}
          // Start loading the screenshot before the click lands.
          onPointerEnter={() => prepare(i)}
          onPointerDown={() => prepare(i)}
          onClick={() => hang(i)}
          onKeyDown={(e) => onKeyDown(e, i)}
        >
          {item.shape}
        </button>
      ))}
    </div>
  )
}
