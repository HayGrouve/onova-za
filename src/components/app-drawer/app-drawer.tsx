'use client'

import {
  ArrowDownIcon,
  DesktopIcon,
  HammerIcon,
  InfoIcon,
  XIcon,
} from '@phosphor-icons/react'
import Link from 'next/link'
import { Dialog } from 'radix-ui'
import {
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
  type RefObject,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'

import { Button } from '@/components/ui/button'
import { accent } from '@/lib/accent'
import {
  DRAWER_QUERY_PARAM,
  type DrawerGroup,
  type DrawerItem,
} from '@/lib/app-drawer'

import styles from './app-drawer.module.css'
import { ProjectIcon } from './project-icon'

// ------------------------------------------------------------------ launch
// Installed on a phone, the hub is a launcher: it starts with the drawer
// open. So does /?drawer=1, the start_url of the manifest.

type Launch = {
  // Open the drawer as the page starts.
  open: boolean
  // The drawer came first: it fills the phone, and its one way out says
  // where it leads, "Към сайта".
  launcher: boolean
}

const NO_LAUNCH: Launch = { open: false, launcher: false }

// Set once the drawer has opened by itself, so a reload inside the installed
// app does not put it back over the page you were reading.
const SEEN_KEY = 'onova-za:drawer-seen'

function seenThisSession() {
  try {
    return window.sessionStorage.getItem(SEEN_KEY) === '1'
  } catch {
    // Storage is blocked: the drawer opens on each load, which is the lesser
    // harm for a launcher.
    return false
  }
}

function isStandalone() {
  // iOS says it on navigator; everyone else through the media query.
  const nav: Navigator & { standalone?: boolean } = window.navigator
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    nav.standalone === true
  )
}

const askedInUrl = () =>
  new URLSearchParams(window.location.search).get(DRAWER_QUERY_PARAM) === '1'

// Read once per page load, before the query is cleaned off the URL. Moving
// between pages keeps this module, so it never opens the drawer again.
let launch: Launch | undefined

function readLaunch(): Launch {
  if (launch) return launch
  const asked = askedInUrl()
  const standalone = isStandalone()
  launch = {
    open: asked || (standalone && !seenThisSession()),
    launcher: asked || standalone,
  }
  return launch
}

// Nothing announces a change: the answer holds for the life of the page.
const subscribe = () => () => {}

// The query has done its job: a reload or a shared link should not open the
// drawer again. Everything else in the URL stays.
function cleanUrl() {
  if (!askedInUrl()) return
  const url = new URL(window.location.href)
  url.searchParams.delete(DRAWER_QUERY_PARAM)
  // Null on purpose. Next's own replaceState copies its router state into
  // the entry and moves the router to the new URL; handed that state back,
  // it takes the call for one of its own and leaves the router on the old
  // URL, which it would write back later.
  window.history.replaceState(
    null,
    '',
    `${url.pathname}${url.search}${url.hash}`,
  )
}

// ------------------------------------------------------------------ gestures
// Whatever follows a finger is moved through its style, never through state:
// nothing renders while you drag.

// A press that moves less than this is still a tap.
const SLOP_PX = 8
// How far up a finger pulls the tab before the drawer opens.
const PULL_PX = 32
// A flick down this fast (px per ms) closes the sheet from any height.
const FLICK = 0.5
// A finger that rested this long (ms) before letting go was not flicking.
const REST_MS = 80

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// The tab: a tap opens the drawer, and so does pulling it up.
function usePull(onOpen: () => void) {
  const pull = useRef<{ startY: number; moved: boolean } | null>(null)
  // The click that ends a pull is not a tap: the pull has opened the drawer
  // already, or it was let go early and meant nothing.
  const swallowClick = useRef(false)

  function end(tab: HTMLButtonElement) {
    pull.current = null
    tab.style.translate = ''
    delete tab.dataset.dragging
  }

  return {
    onPointerDown(e: PointerEvent<HTMLButtonElement>) {
      if (e.pointerType === 'mouse' && e.button !== 0) return
      pull.current = { startY: e.clientY, moved: false }
      swallowClick.current = false
    },
    onPointerMove(e: PointerEvent<HTMLButtonElement>) {
      const p = pull.current
      if (!p) return
      const tab = e.currentTarget
      // A mouse that let go somewhere else.
      if (e.pointerType === 'mouse' && e.buttons === 0) return end(tab)
      const dy = Math.min(0, e.clientY - p.startY)
      if (!p.moved) {
        if (dy > -SLOP_PX) return
        p.moved = true
        swallowClick.current = true
        tab.dataset.dragging = ''
        try {
          // Only now, so a plain tap is never captured.
          tab.setPointerCapture(e.pointerId)
        } catch {
          // The pointer is gone already; the pull ends with it.
        }
      }
      if (dy <= -PULL_PX) {
        end(tab)
        onOpen()
        return
      }
      tab.style.translate = `0 ${dy / 2}px`
    },
    onPointerUp: (e: PointerEvent<HTMLButtonElement>) => end(e.currentTarget),
    onPointerCancel(e: PointerEvent<HTMLButtonElement>) {
      swallowClick.current = false
      end(e.currentTarget)
    },
    onClick(e: MouseEvent<HTMLButtonElement>) {
      if (swallowClick.current) {
        swallowClick.current = false
        if (e.detail !== 0) return
      }
      onOpen()
    },
  }
}

type SheetDrag = {
  startY: number
  lastY: number
  lastT: number
  velocity: number
  height: number
}

// The sheet: drag it down to close it, by the handle and the header, or by
// the grid while the grid is scrolled to its top.
function useSheetDrag(
  sheetRef: RefObject<HTMLDivElement | null>,
  scrimRef: RefObject<HTMLDivElement | null>,
  onClose: () => void,
) {
  const drag = useRef<SheetDrag | null>(null)
  // A press on the grid that may yet turn into a drag.
  const press = useRef<{ x: number; y: number } | null>(null)
  // The click that ends a drag over an icon must not open it.
  const swallowClick = useRef(false)

  // Back to rest, with nothing left over from a drag. Also before every
  // opening: the sheet may still be on its way out from the last one.
  function reset() {
    drag.current = null
    press.current = null
    swallowClick.current = false
    const sheet = sheetRef.current
    const scrim = scrimRef.current
    if (sheet) {
      sheet.style.translate = ''
      delete sheet.dataset.dragging
      delete sheet.dataset.settling
    }
    if (scrim) {
      scrim.style.opacity = ''
      delete scrim.dataset.settling
    }
  }

  function settled() {
    delete sheetRef.current?.dataset.settling
    delete scrimRef.current?.dataset.settling
  }

  function begin(y: number, t: number) {
    const sheet = sheetRef.current
    if (!sheet) return
    settled()
    drag.current = {
      startY: y,
      lastY: y,
      lastT: t,
      velocity: 0,
      height: sheet.offsetHeight,
    }
    sheet.dataset.dragging = ''
  }

  function move(y: number, t: number) {
    const d = drag.current
    const sheet = sheetRef.current
    if (!d || !sheet) return
    const dt = t - d.lastT
    if (dt > 0) d.velocity = 0.7 * ((y - d.lastY) / dt) + 0.3 * d.velocity
    d.lastY = y
    d.lastT = t
    const dy = Math.max(0, y - d.startY)
    sheet.style.translate = `0 ${dy}px`
    if (scrimRef.current) {
      scrimRef.current.style.opacity = String(
        1 - Math.min(dy / d.height, 1) * 0.7,
      )
    }
  }

  // `letGo` is false when the gesture was taken away, not let go.
  function end(y: number, t: number, letGo: boolean) {
    const d = drag.current
    if (!d) return
    drag.current = null
    const sheet = sheetRef.current
    const scrim = scrimRef.current
    delete sheet?.dataset.dragging
    const dy = Math.max(0, y - d.startY)
    const far = dy > Math.min(d.height / 3, 140)
    const flicked = d.velocity > FLICK && dy > 12 && t - d.lastT < REST_MS
    if (letGo && (far || flicked)) {
      // The closing animation starts from where the finger let go.
      onClose()
      return
    }
    // Back up. It eases only if there is a way to go and motion is welcome;
    // otherwise no transition would run to end the settling.
    const eases = dy > 0 && !calm()
    if (sheet) {
      if (eases) sheet.dataset.settling = ''
      sheet.style.translate = ''
    }
    if (scrim) {
      if (eases) scrim.dataset.settling = ''
      scrim.style.opacity = ''
    }
  }

  // Has this press on the grid become a drag down? Only from the top of the
  // grid, past a tap's slop, and more down than sideways.
  function pulledDown(grid: HTMLElement, x: number, y: number) {
    const p = press.current
    if (!p) return false
    const dx = Math.abs(x - p.x)
    const dy = y - p.y
    if (grid.scrollTop > 0 || dx > SLOP_PX || dy < -SLOP_PX) {
      // A scroll or some other gesture: not ours.
      press.current = null
      return false
    }
    if (dy <= SLOP_PX || dy <= dx) return false
    press.current = null
    return true
  }

  // The handle and the header never scroll (touch-action: none), so pointer
  // events carry a finger and a mouse alike.
  const grip = {
    onPointerDown(e: PointerEvent<HTMLDivElement>) {
      if (e.pointerType === 'mouse' && e.button !== 0) return
      // The buttons in the header stay buttons.
      if (e.target instanceof Element && e.target.closest('button, a')) return
      begin(e.clientY, e.timeStamp)
      try {
        e.currentTarget.setPointerCapture(e.pointerId)
      } catch {
        // The pointer is gone already; its cancel ends the drag.
      }
    },
    onPointerMove(e: PointerEvent<HTMLDivElement>) {
      if (e.pointerType === 'mouse' && e.buttons === 0) {
        end(e.clientY, e.timeStamp, false)
        return
      }
      move(e.clientY, e.timeStamp)
    },
    onPointerUp: (e: PointerEvent<HTMLDivElement>) =>
      end(e.clientY, e.timeStamp, true),
    onPointerCancel: (e: PointerEvent<HTMLDivElement>) =>
      end(e.clientY, e.timeStamp, false),
  }

  // The grid, under a mouse or a pen. A finger is handled below.
  const grid = {
    onPointerDown(e: PointerEvent<HTMLDivElement>) {
      swallowClick.current = false
      if (e.pointerType === 'touch') return
      if (e.pointerType === 'mouse' && e.button !== 0) return
      press.current = { x: e.clientX, y: e.clientY }
    },
    onPointerMove(e: PointerEvent<HTMLDivElement>) {
      if (e.pointerType === 'touch') return
      if (e.pointerType === 'mouse' && e.buttons === 0) {
        press.current = null
        end(e.clientY, e.timeStamp, false)
        return
      }
      if (drag.current) return move(e.clientY, e.timeStamp)
      if (!pulledDown(e.currentTarget, e.clientX, e.clientY)) return
      swallowClick.current = true
      window.getSelection()?.removeAllRanges()
      begin(e.clientY, e.timeStamp)
      try {
        e.currentTarget.setPointerCapture(e.pointerId)
      } catch {
        // The pointer is gone already; its cancel ends the drag.
      }
    },
    onPointerUp(e: PointerEvent<HTMLDivElement>) {
      if (e.pointerType === 'touch') return
      press.current = null
      end(e.clientY, e.timeStamp, true)
    },
    onPointerCancel(e: PointerEvent<HTMLDivElement>) {
      if (e.pointerType === 'touch') return
      press.current = null
      end(e.clientY, e.timeStamp, false)
    },
    onClickCapture(e: MouseEvent<HTMLDivElement>) {
      if (!swallowClick.current) return
      swallowClick.current = false
      if (e.detail === 0) return
      e.preventDefault()
      e.stopPropagation()
    },
  }

  // The grid, under a finger. It scrolls, so the browser takes a vertical
  // swipe for itself and cancels the pointer; the one way to keep a swipe
  // down from the top is to refuse the first touchmove, which React's own
  // (passive) listeners cannot do.
  function watchTouch(node: HTMLDivElement | null) {
    if (!node) return
    const start = (e: TouchEvent) => {
      const touch = e.touches.length === 1 ? e.touches[0] : undefined
      press.current = touch ? { x: touch.clientX, y: touch.clientY } : null
    }
    const moved = (e: TouchEvent) => {
      const touch = e.touches[0]
      if (!touch) return
      if (drag.current) {
        if (e.cancelable) e.preventDefault()
        move(touch.clientY, e.timeStamp)
        return
      }
      if (!pulledDown(node, touch.clientX, touch.clientY)) return
      // Too late to refuse: the browser is scrolling already.
      if (!e.cancelable) return
      e.preventDefault()
      swallowClick.current = true
      begin(touch.clientY, e.timeStamp)
    }
    const ended = (e: TouchEvent) => {
      press.current = null
      const touch = e.changedTouches[0]
      end(
        touch?.clientY ?? 0,
        e.timeStamp,
        e.type === 'touchend' && Boolean(touch),
      )
    }
    node.addEventListener('touchstart', start, { passive: true })
    node.addEventListener('touchmove', moved, { passive: false })
    node.addEventListener('touchend', ended)
    node.addEventListener('touchcancel', ended)
    return () => {
      node.removeEventListener('touchstart', start)
      node.removeEventListener('touchmove', moved)
      node.removeEventListener('touchend', ended)
      node.removeEventListener('touchcancel', ended)
    }
  }

  return { reset, settled, grip, grid, watchTouch }
}

// --------------------------------------------------------------------- light
// The sheet is lit from behind in the colours of its projects, and the
// project you point at lights its own corner of it. Where the light sits
// and what it does on a launch go through style, like a drag.

// How long a finger's choice stays on the sheet after it lifts (ms).
const LINGER_MS = 900

// The middle of a project's icon, measured from the sheet's top left corner.
function iconCentre(sheet: HTMLElement, app: HTMLElement) {
  const from = sheet.getBoundingClientRect()
  const icon = (
    app.querySelector('[data-accent]') ?? app
  ).getBoundingClientRect()
  return {
    x: icon.left + icon.width / 2 - from.left,
    y: icon.top + icon.height / 2 - from.top,
    width: from.width,
    height: from.height,
  }
}

function useLight(sheetRef: RefObject<HTMLDivElement | null>) {
  const lightRef = useRef<HTMLDivElement>(null)
  const burstRef = useRef<HTMLSpanElement>(null)
  // The project being pointed at: by a mouse over it, a finger on it or the
  // keyboard's focus. It finishes the phrase in the header.
  const [pointed, setPointed] = useState<DrawerItem | null>(null)
  const linger = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(linger.current), [])

  function aim(x: number, y: number) {
    const light = lightRef.current
    if (!light) return
    light.style.setProperty('--mx', `${x}px`)
    light.style.setProperty('--my', `${y}px`)
  }

  return {
    lightRef,
    burstRef,
    pointed,
    // `at` is the project's link when the light should move to its icon: a
    // finger or the keyboard. A mouse carries the light itself (follow).
    point(item: DrawerItem, at?: HTMLElement) {
      window.clearTimeout(linger.current)
      lightRef.current?.style.setProperty('--spot-h', String(item.hue))
      const sheet = sheetRef.current
      if (at && sheet) {
        const { x, y } = iconCentre(sheet, at)
        aim(x, y)
      }
      setPointed(item)
    },
    unpoint(after = 0) {
      window.clearTimeout(linger.current)
      if (after === 0) setPointed(null)
      else linger.current = window.setTimeout(() => setPointed(null), after)
    },
    follow(e: PointerEvent<HTMLDivElement>) {
      if (e.pointerType !== 'mouse') return
      const from = e.currentTarget.getBoundingClientRect()
      aim(e.clientX - from.left, e.clientY - from.top)
    },
    // A project opens: its colour spreads over the sheet from its icon.
    burst(item: DrawerItem, app: HTMLElement) {
      const sheet = sheetRef.current
      const ring = burstRef.current
      if (!sheet || !ring || calm()) return
      const { x, y, width, height } = iconCentre(sheet, app)
      // Far enough to reach the furthest corner.
      const r = Math.hypot(Math.max(x, width - x), Math.max(y, height - y))
      ring.style.setProperty('--h', String(item.hue))
      ring.style.left = `${x - r}px`
      ring.style.top = `${y - r}px`
      ring.style.width = ring.style.height = `${2 * r}px`
      ring.animate(
        [
          { scale: 0.04, opacity: 0.9 },
          { scale: 1, opacity: 0 },
        ],
        { duration: 680, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' },
      )
    },
  }
}

// One stop a project, in the order they stand on the sheet. The lightness
// and chroma are the stylesheet's (--hue-l, --hue-c).
const hueStops = (hues: readonly number[]) =>
  // A gradient needs two stops, even for one project.
  (hues.length === 1 ? [hues[0], hues[0]] : hues)
    .map((h) => `oklch(var(--hue-l) var(--hue-c) ${h})`)
    .join(', ')

// Three of the projects lend their colour to the clouds behind the sheet:
// the first, and the ones a third and two thirds of the way down the list.
const cloudHues = (hues: readonly number[]) =>
  [0, 1, 2].map((n) => hues[Math.floor((n * hues.length) / 3)])

// ------------------------------------------------------------------ drawer

export function AppDrawer({ groups }: { groups: DrawerGroup[] }) {
  const launched = useSyncExternalStore(subscribe, readLaunch, () => NO_LAUNCH)
  // What you last asked for; until then, what the launch says.
  const [asked, setAsked] = useState<boolean | null>(null)
  const open = asked ?? launched.open

  const tabRef = useRef<HTMLButtonElement>(null)
  const sheetRef = useRef<HTMLDivElement>(null)
  const scrimRef = useRef<HTMLDivElement>(null)
  const closingForNav = useRef(false)
  const { reset, settled, grip, grid, watchTouch } = useSheetDrag(
    sheetRef,
    scrimRef,
    () => setAsked(false),
  )
  const { lightRef, burstRef, pointed, point, unpoint, follow, burst } =
    useLight(sheetRef)

  function openDrawer() {
    closingForNav.current = false
    reset()
    unpoint()
    setAsked(true)
  }
  const pull = usePull(openDrawer)

  const hues = groups.flatMap((group) => group.items.map((item) => item.hue))
  const drawerHues = { '--drawer-hues': hueStops(hues) } as CSSProperties
  // Where each group starts in the count of every project on the sheet.
  const starts = groups.map((_, g) =>
    groups.slice(0, g).reduce((n, group) => n + group.items.length, 0),
  )

  useEffect(() => {
    if (readLaunch().open) {
      try {
        window.sessionStorage.setItem(SEEN_KEY, '1')
      } catch {
        // See seenThisSession.
      }
    }
    // A beat later: Next takes over history.replaceState in an effect of
    // its router, and a parent's effects run after a child's.
    const later = window.setTimeout(cleanUrl)
    return () => window.clearTimeout(later)
  }, [])

  if (groups.length === 0) return null

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (next) openDrawer()
        else setAsked(false)
      }}
    >
      <button
        ref={tabRef}
        type="button"
        className={styles.trigger}
        // Its own layer in a view transition, like the header, so a morphing
        // cover passes under it. Set here because a CSS module would rename
        // it.
        style={{ viewTransitionName: 'app-drawer-trigger', ...drawerHues }}
        aria-haspopup="dialog"
        aria-expanded={open}
        data-open={open ? '' : undefined}
        {...pull}
      >
        <span className={styles.grab} aria-hidden="true" />
        Приложения
      </button>

      <Dialog.Portal>
        <Dialog.Overlay ref={scrimRef} className={styles.scrim} />
        <Dialog.Content
          ref={sheetRef}
          className={styles.sheet}
          data-launcher={launched.launcher ? '' : undefined}
          data-pointed={pointed ? '' : undefined}
          style={drawerHues}
          tabIndex={-1}
          // The title names it; there is nothing more to describe.
          aria-describedby={undefined}
          // Focus goes to the sheet, not to its first button: a phone that
          // starts here should not show a ring before anything is touched.
          onOpenAutoFocus={(e) => {
            e.preventDefault()
            sheetRef.current?.focus()
          }}
          onCloseAutoFocus={(e) => {
            e.preventDefault()
            if (closingForNav.current) {
              closingForNav.current = false
              return
            }
            tabRef.current?.focus({ preventScroll: true })
          }}
          onTransitionEnd={(e) => {
            if (e.target === e.currentTarget) settled()
          }}
          onPointerMove={follow}
        >
          <div ref={lightRef} className={styles.light} aria-hidden="true">
            {cloudHues(hues).map((hue, n) => (
              <span
                key={n}
                className={styles.cloud}
                style={{ '--h': hue } as CSSProperties}
              />
            ))}
            <span className={styles.spot} />
            <span ref={burstRef} className={styles.burst} />
          </div>

          <div className={styles.grip} {...grip}>
            <span className={styles.handle} aria-hidden="true" />
            <div className={styles.head}>
              <div className={styles.phrase}>
                <Dialog.Title className={styles.mark}>
                  <span className="sr-only">Приложенията на </span>
                  онова за
                </Dialog.Title>
                <Blank item={pointed} />
              </div>
              {/* One way out, named for where you are: from the launcher
                  it leads to the site, on the site it closes the drawer. */}
              <Dialog.Close asChild>
                {launched.launcher ? (
                  <Button variant="secondary" size="sm">
                    Към сайта
                    <ArrowDownIcon weight="bold" aria-hidden="true" />
                  </Button>
                ) : (
                  <Button
                    variant="quiet"
                    size="icon"
                    className={styles.close}
                    aria-label="Затвори"
                  >
                    <XIcon weight="bold" aria-hidden="true" />
                  </Button>
                )}
              </Dialog.Close>
            </div>
          </div>

          <div ref={watchTouch} className={styles.body} {...grid}>
            {groups.map((group, g) => (
              <section
                key={group.id}
                aria-labelledby={`app-drawer-${group.id}`}
              >
                <h3
                  id={`app-drawer-${group.id}`}
                  className={styles.groupTitle}
                  style={{ '--i': starts[g] } as CSSProperties}
                >
                  {group.title}
                </h3>
                <ul className={styles.grid}>
                  {group.items.map((item, n) => (
                    <li
                      key={item.slug}
                      className={styles.cell}
                      style={{ '--i': starts[g] + n } as CSSProperties}
                    >
                      <App
                        item={item}
                        pointed={pointed?.slug === item.slug}
                        onPoint={(at) => point(item, at)}
                        onUnpoint={unpoint}
                        onOpen={(app) => {
                          burst(item, app)
                          if (item.external) return
                          closingForNav.current = true
                          setAsked(false)
                        }}
                      />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

// The blank after "онова за" in the header: a rule until a project is
// pointed at, then that project's за-фраза in its colour. For the eye only;
// every link says its whole phrase in its own name.
function Blank({ item }: { item: DrawerItem | null }) {
  const ref = useRef<HTMLSpanElement>(null)

  // A за-фраза too long for what the header has left is scaled to fit it.
  useLayoutEffect(() => {
    const blank = ref.current
    const noun = blank?.firstElementChild
    if (!blank || !item || !(noun instanceof HTMLElement)) return
    const room = blank.clientWidth
    const needs = noun.offsetWidth
    noun.style.scale = needs > room && needs > 0 ? String(room / needs) : ''
  }, [item])

  return (
    <span ref={ref} className={styles.blank} aria-hidden="true">
      {item ? (
        <span key={item.slug} className={styles.noun} {...accent(item.hue)}>
          {item.za}
        </span>
      ) : (
        <span className={styles.rule} />
      )}
    </span>
  )
}

// One project: its icon and, under it, its за-фраза. What is live opens
// where it lives, in a new tab, so the drawer stays ready behind it. What is
// not goes to its page here and closes the drawer.
function App({
  item,
  pointed,
  onPoint,
  onUnpoint,
  onOpen,
}: {
  item: DrawerItem
  pointed: boolean
  // With the link itself when the light should move to its icon.
  onPoint: (at?: HTMLElement) => void
  onUnpoint: (after?: number) => void
  onOpen: (app: HTMLElement) => void
}) {
  // A mouse points by being over it, a finger by pressing it (and the
  // choice lingers a moment after it lifts), the keyboard by its focus.
  const pointing = {
    'data-pointed': pointed ? '' : undefined,
    onPointerEnter: (e: PointerEvent<HTMLAnchorElement>) => {
      if (e.pointerType === 'mouse') onPoint()
    },
    onPointerLeave: (e: PointerEvent<HTMLAnchorElement>) => {
      if (e.pointerType === 'mouse') onUnpoint()
    },
    onPointerDown: (e: PointerEvent<HTMLAnchorElement>) => {
      if (e.pointerType !== 'mouse') onPoint(e.currentTarget)
    },
    onPointerUp: (e: PointerEvent<HTMLAnchorElement>) => {
      if (e.pointerType !== 'mouse') onUnpoint(LINGER_MS)
    },
    onPointerCancel: (e: PointerEvent<HTMLAnchorElement>) => {
      if (e.pointerType !== 'mouse') onUnpoint(LINGER_MS)
    },
    onFocus: (e: { currentTarget: HTMLAnchorElement }) => {
      if (e.currentTarget.matches(':focus-visible')) onPoint(e.currentTarget)
    },
    onBlur: () => onUnpoint(),
    onClick: (e: MouseEvent<HTMLAnchorElement>) => onOpen(e.currentTarget),
  }
  const inside = (
    <>
      <span className={styles.iconWrap}>
        <ProjectIcon icon={item.icon} hue={item.hue} />
        <StaysHere item={item} />
      </span>
      <span className={styles.label}>{item.za}</span>
    </>
  )

  // Not draggable: a mouse that drags an icon drags the sheet.
  if (item.external) {
    return (
      <a
        href={item.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={item.actionLabel}
        className={styles.app}
        draggable={false}
        {...pointing}
      >
        {inside}
      </a>
    )
  }
  return (
    <Link
      href={item.href}
      aria-label={item.actionLabel}
      className={styles.app}
      draggable={false}
      {...pointing}
    >
      {inside}
    </Link>
  )
}

// The small mark on the corner of a project that does not open from here,
// and why: it runs on a computer, or it is not out yet. The word is in the
// link's name and, for a mouse, in the mark's title.
function StaysHere({ item }: { item: DrawerItem }) {
  if (item.external) return null
  const unfinished = item.status === 'building' || item.status === 'experiment'
  return (
    <span className={styles.badge} title={item.hint} aria-hidden="true">
      {item.type === 'desktop' ? (
        <DesktopIcon weight="bold" />
      ) : unfinished ? (
        <HammerIcon weight="bold" />
      ) : (
        <InfoIcon weight="bold" />
      )}
    </span>
  )
}
