'use client'

import { Pause, Play } from '@phosphor-icons/react/dist/ssr'
import {
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  createContext,
  use,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'

import styles from './hero.module.css'

type State = {
  active: number
  count: number
  rendered: (i: number) => boolean
  prepare: (i: number) => void
  show: (i: number) => void
  next: () => void
  playing: boolean
  togglePlaying: () => void
  hover: (on: boolean) => void
}

const RotatorContext = createContext<State | null>(null)

// Every piece below sits inside <Rotator>, so the context is always there.
function useRotator() {
  const state = use(RotatorContext)
  if (!state) throw new Error('Rotator parts must sit inside <Rotator>')
  return state
}

// Holds which project the hero shows. The server HTML is the first one, so
// without JS the hero is simply static. The clock lives in CSS: the active
// control's progress bar is an animation gated by prefers-reduced-motion,
// and when it ends the next project shows. With reduced motion there is no
// animation, so nothing advances on its own; with one project there are no
// tabs and no clock at all.
//
// It pauses (and resumes where it was) while the pointer rests on the
// stage, while keyboard focus is on a link or a project tab in the hero,
// while the hero is out of the middle of the screen and while the tab is
// hidden. The pause button stops it until pressed again.
export function Rotator({
  hues,
  className,
  children,
}: {
  // One per project, in order: the blank's underline takes the active hue.
  hues: readonly number[]
  className?: string
  children: ReactNode
}) {
  const count = hues.length
  const [active, setActive] = useState(0)
  const [seen, setSeen] = useState<readonly number[]>([0])
  const hydrated = useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  )
  const [playing, setPlaying] = useState(true)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [onScreen, setOnScreen] = useState(true)
  const tabHidden = useSyncExternalStore(
    subscribeVisibility,
    () => document.hidden,
    () => false,
  )
  const ref = useRef<HTMLDivElement>(null)

  // Whether any of the hero crosses the middle half of the screen. Not a
  // share of its own height: on a landscape phone the hero is taller than
  // the screen and could never be 35% visible.
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => setOnScreen(entry.isIntersecting),
      { rootMargin: '-25% 0px -25% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const prepare = (i: number) =>
    setSeen((list) => (list.includes(i) ? list : [...list, i]))
  const show = (i: number) => {
    prepare(i)
    setActive(i)
  }
  const state: State = {
    active,
    count,
    // A slide's screenshot only enters the page once it is shown or about to
    // be (the next one after hydration, or one you point at or focus). The
    // first visit loads one hero image, not six.
    rendered: (i) =>
      seen.includes(i) || (hydrated && i === (active + 1) % count),
    prepare,
    show,
    next: () => count > 1 && show((active + 1) % count),
    playing,
    togglePlaying: () => setPlaying((on) => !on),
    hover: setHovered,
  }
  const paused = hovered || focused || !onScreen || tabHidden

  return (
    <RotatorContext value={state}>
      <div
        ref={ref}
        className={className}
        data-paused={paused || undefined}
        data-stopped={playing ? undefined : ''}
        style={{ '--blank-h': hues[active] } as CSSProperties}
        // Keyboard focus pauses so a slide never changes under a reader. A
        // click focuses too, so only :focus-visible counts, and never on the
        // pause button: pressing Пусни must start the turn right away.
        onFocus={(e) =>
          setFocused(
            e.target.matches(':focus-visible') &&
              !e.target.hasAttribute('data-rotator-toggle'),
          )
        }
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false)
        }}
      >
        {children}
      </div>
    </RotatorContext>
  )
}

const noSubscribe = () => () => {}

// How far from the strip's edge the active tab stops, in px: just past the
// fade (--fade in hero.module.css), so its word is never the faded one.
const EDGE = 28

function subscribeVisibility(onChange: () => void) {
  document.addEventListener('visibilitychange', onChange)
  return () => document.removeEventListener('visibilitychange', onChange)
}

// One word of the blank. All words share one grid cell; data-on shows one.
// The word is drawn by CSS from data-word (hero.module.css), not written as
// text: the heading's text then reads "онова за малките полезни неща" to a
// crawler or a copy, instead of every за-фраза run together.
export function Word({
  index,
  word,
  className,
}: {
  index: number
  word: string
  className?: string
}) {
  const { active } = useRotator()
  return (
    <span
      className={className}
      data-word={word}
      data-on={index === active || undefined}
    />
  )
}

// One slide of the stage: the panel of its tab. Every slide keeps its box (so
// the swap can fade between them); only the content waits until it is needed.
export function Slide({
  index,
  id,
  labelledBy,
  className,
  children,
}: {
  index: number
  id: string
  // The id of the tab that shows this slide.
  labelledBy: string
  className?: string
  children: ReactNode
}) {
  const { active, count, rendered } = useRotator()
  // One project has no tabs, so its slide is not a tab panel either.
  const panel = count > 1
  return (
    <div
      id={id}
      role={panel ? 'tabpanel' : undefined}
      aria-labelledby={panel ? labelledBy : undefined}
      className={className}
      data-on={index === active || undefined}
    >
      {rendered(index) ? children : null}
    </div>
  )
}

// Only the stage pauses on hover: the hero fills the first screen, so a
// mouse resting anywhere on it would stop the rotation for good, and the
// tabs must keep the turn going after a click.
export function PauseOnHover({
  className,
  children,
}: {
  className?: string
  children: ReactNode
}) {
  const { hover } = useRotator()
  return (
    <div
      className={className}
      onPointerEnter={(e) => e.pointerType === 'mouse' && hover(true)}
      onPointerLeave={() => hover(false)}
    >
      {children}
    </div>
  )
}

// The projects under the stage, as tabs: one Tab stop, then the arrow keys
// (and Home and End) move between them and show each one's screen. Then the
// pause button.
export function RotatorTabs({
  items,
}: {
  items: readonly { slug: string; za: string; id: string; panelId: string }[]
}) {
  const { active, count, prepare, show, next, playing, togglePlaying } =
    useRotator()
  const strip = useRef<HTMLDivElement>(null)
  // Which ends of the strip have words scrolled out of sight.
  const [more, setMore] = useState({ start: false, end: false })

  // On a phone the tabs scroll sideways; keep the active one in view, clear
  // of the fade at either end. Only the strip scrolls, never the page.
  useEffect(() => {
    const el = strip.current
    const button = el?.children[active] as HTMLElement | undefined
    if (!el || !button || el.scrollWidth <= el.clientWidth) return
    // .tabs is positioned, so offsetLeft is measured from the strip.
    const left = button.offsetLeft
    if (
      left - EDGE < el.scrollLeft ||
      left + button.offsetWidth + EDGE > el.scrollLeft + el.clientWidth
    ) {
      el.scrollTo({ left: left - EDGE })
    }
  }, [active])

  // The strip fades at an end only while that end hides something: the
  // first and the last word say so, by being fully in the strip or not. An
  // observer, not a scroll listener; with room for every word (a wide
  // screen) neither end ever fades.
  useEffect(() => {
    const el = strip.current
    const first = el?.firstElementChild
    const last = el?.lastElementChild
    if (!el || !first || !last || first === last) return
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const hidden = entry.intersectionRatio < 0.98
          const end = entry.target === last ? 'end' : 'start'
          setMore((m) => (m[end] === hidden ? m : { ...m, [end]: hidden }))
        }
      },
      { root: el, threshold: [0, 0.98, 1] },
    )
    io.observe(first)
    io.observe(last)
    return () => io.disconnect()
  }, [count])

  // One project: nothing to pick and nothing to turn.
  if (count < 2) return null

  // Roving tabindex: only the showing tab is in the Tab order, and an arrow
  // key moves focus and the stage together.
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const to = {
      ArrowRight: (i + 1) % count,
      ArrowLeft: (i - 1 + count) % count,
      Home: 0,
      End: count - 1,
    }[e.key]
    if (to === undefined) return
    e.preventDefault()
    show(to)
    const tab = strip.current?.children[to]
    if (tab instanceof HTMLElement) tab.focus()
  }

  const label = playing ? 'Спри смяната' : 'Пусни смяната'
  return (
    <div className={styles.tabsBar}>
      <div
        ref={strip}
        className={styles.tabs}
        role="tablist"
        aria-label="Избери проект"
        data-more-start={more.start ? '' : undefined}
        data-more-end={more.end ? '' : undefined}
      >
        {items.map((item, i) => (
          <button
            key={item.slug}
            type="button"
            role="tab"
            id={item.id}
            aria-selected={i === active}
            aria-controls={item.panelId}
            tabIndex={i === active ? 0 : -1}
            className={styles.tab}
            // Start loading the screenshot before the click lands.
            onPointerEnter={() => prepare(i)}
            onPointerDown={() => prepare(i)}
            onClick={() => show(i)}
            onKeyDown={(e) => onKeyDown(e, i)}
          >
            <span className={styles.tabText} data-text={item.za}>
              <span className="sr-only">онова за </span>
              {item.za}
            </span>
            <span className={styles.track} aria-hidden="true">
              <span
                className={styles.progress}
                onAnimationEnd={i === active ? next : undefined}
              />
            </span>
          </button>
        ))}
      </div>
      <button
        type="button"
        className={styles.pause}
        data-rotator-toggle=""
        onClick={togglePlaying}
        aria-label={label}
        title={label}
      >
        {playing ? (
          <Pause weight="fill" aria-hidden="true" />
        ) : (
          <Play weight="fill" aria-hidden="true" />
        )}
      </button>
    </div>
  )
}
