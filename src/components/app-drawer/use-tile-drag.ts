import {
  type MouseEvent,
  type PointerEvent,
  type RefObject,
  useEffect,
  useRef,
  useState,
} from 'react'

import { COLUMNS, slotAt } from '@/lib/drawer-grid'

import { SLOP_PX } from './gesture'

// Dragging a project in Подреди. A pinned one follows a finger at once. One
// that is not pinned waits for a short hold first, so that a finger can still
// scroll the grid; a mouse needs no waiting. The project itself stays where
// it is and a copy of it (the ghost) follows the pointer through its style;
// a render happens only when it comes over another place.

// How long a finger holds a project before it comes loose (ms).
const HOLD_MS = 220
// How far below the pins the pointer still counts as over them.
const REACH_PX = 24
// Near the top or the bottom of the grid it scrolls by itself: how near, and
// how fast at the very edge (px a frame).
const EDGE_PX = 44
const EDGE_SPEED = 9

export type Drag = {
  slug: string
  // Where it would land among the pins; null is its place at home.
  over: number | null
  // Where the ghost starts, from the top left corner of the sheet.
  left: number
  top: number
  width: number
}

type Press = {
  slug: string
  pinned: boolean
  x: number
  y: number
  touch: boolean
  pointerId: number
  hold?: number
}

export function useTileDrag({
  scrollRef,
  pinsRef,
  ghostRef,
  pins,
  onLift,
  onDrop,
}: {
  scrollRef: RefObject<HTMLDivElement | null>
  pinsRef: RefObject<HTMLUListElement | null>
  ghostRef: RefObject<HTMLDivElement | null>
  pins: readonly string[]
  onLift: (slug: string) => void
  onDrop: (slug: string, over: number | null, from: DOMRect) => void
}) {
  const [drag, setDrag] = useState<Drag | null>(null)
  const press = useRef<Press | null>(null)
  const active = useRef<Drag | null>(null)
  const at = useRef({ x: 0, y: 0 })
  const frame = useRef(0)
  // The click that ends a drag is not a tap on what is under it.
  const swallowClick = useRef(false)

  function clear() {
    window.clearTimeout(press.current?.hold)
    window.cancelAnimationFrame(frame.current)
    press.current = null
    active.current = null
  }

  // Where the pointer is now: the ghost goes there, and the place under it
  // opens up.
  function follow() {
    const p = press.current
    const d = active.current
    const zone = pinsRef.current?.getBoundingClientRect()
    if (!p || !d || !zone) return
    const { x, y } = at.current
    if (ghostRef.current) {
      ghostRef.current.style.translate = `${x - p.x}px ${y - p.y}px`
    }
    // One more place than there are pins, unless it is one of them.
    const count = pins.length + (p.pinned ? 0 : 1)
    const over =
      y > zone.bottom + REACH_PX
        ? null
        : slotAt(
            { x: x - zone.left, y: y - zone.top },
            {
              width: zone.width,
              height: zone.height,
              rows: Math.ceil(
                (pinsRef.current?.children.length ?? 1) / COLUMNS,
              ),
            },
            count,
          )
    if (over === d.over) return
    active.current = { ...d, over }
    setDrag(active.current)
  }

  function scrollAtEdge() {
    const scroll = scrollRef.current
    if (!active.current || !scroll) return
    const box = scroll.getBoundingClientRect()
    const up = EDGE_PX - (at.current.y - box.top)
    const down = EDGE_PX - (box.bottom - at.current.y)
    const push = up > 0 ? -up : Math.max(0, down)
    if (push !== 0) {
      const was = scroll.scrollTop
      scroll.scrollTop +=
        (Math.max(-EDGE_PX, Math.min(EDGE_PX, push)) / EDGE_PX) * EDGE_SPEED
      if (scroll.scrollTop !== was) follow()
    }
    frame.current = window.requestAnimationFrame(scrollAtEdge)
  }

  function begin() {
    const p = press.current
    const scroll = scrollRef.current
    const tile = scroll?.querySelector(`[data-tile="${p?.slug}"]`)
    const sheet = scroll?.parentElement?.getBoundingClientRect()
    if (!p || !scroll || !tile || !sheet) return clear()
    const from = tile.getBoundingClientRect()
    const index = pins.indexOf(p.slug)
    active.current = {
      slug: p.slug,
      over: index < 0 ? null : index,
      left: from.left - sheet.left,
      top: from.top - sheet.top,
      width: from.width,
    }
    swallowClick.current = true
    try {
      scroll.setPointerCapture(p.pointerId)
    } catch {
      // The pointer is gone already; its cancel ends the drag.
    }
    setDrag(active.current)
    onLift(p.slug)
    frame.current = window.requestAnimationFrame(scrollAtEdge)
  }

  function cancel() {
    const was = active.current !== null
    clear()
    if (was) setDrag(null)
    return was
  }

  useEffect(
    () => () => {
      window.clearTimeout(press.current?.hold)
      window.cancelAnimationFrame(frame.current)
    },
    [],
  )

  // A held project must not let the browser scroll under it. Only a listener
  // that is not passive may refuse, and React's are.
  useEffect(() => {
    const scroll = scrollRef.current
    const refuse = (e: TouchEvent) => {
      if (active.current && e.cancelable) e.preventDefault()
    }
    scroll?.addEventListener('touchmove', refuse, { passive: false })
    return () => scroll?.removeEventListener('touchmove', refuse)
  }, [scrollRef])

  const handlers = {
    onPointerDown(e: PointerEvent<HTMLDivElement>) {
      swallowClick.current = false
      if (!e.isPrimary || e.button !== 0 || active.current) return
      const tile =
        e.target instanceof Element
          ? e.target.closest<HTMLElement>('[data-tile]')
          : null
      const slug = tile?.dataset.tile
      if (!slug) return
      const pinned = pins.includes(slug)
      const touch = e.pointerType === 'touch'
      at.current = { x: e.clientX, y: e.clientY }
      press.current = {
        slug,
        pinned,
        touch,
        x: e.clientX,
        y: e.clientY,
        pointerId: e.pointerId,
        hold: touch && !pinned ? window.setTimeout(begin, HOLD_MS) : undefined,
      }
    },
    onPointerMove(e: PointerEvent<HTMLDivElement>) {
      const p = press.current
      if (!p || e.pointerId !== p.pointerId) return
      // A mouse that let go somewhere else.
      if (e.pointerType === 'mouse' && e.buttons === 0) return void cancel()
      at.current = { x: e.clientX, y: e.clientY }
      if (active.current) return follow()
      if (Math.hypot(e.clientX - p.x, e.clientY - p.y) <= SLOP_PX) return
      // A finger that moves before the hold is over is scrolling.
      if (p.touch && !p.pinned) return clear()
      begin()
      follow()
    },
    onPointerUp(e: PointerEvent<HTMLDivElement>) {
      const p = press.current
      if (!p || e.pointerId !== p.pointerId) return
      const d = active.current
      const from = ghostRef.current?.getBoundingClientRect()
      clear()
      if (!d) return
      setDrag(null)
      if (from) onDrop(d.slug, d.over, from)
    },
    onPointerCancel: () => void cancel(),
    // A long press is ours, not the browser's menu.
    onContextMenu(e: MouseEvent<HTMLDivElement>) {
      if (press.current?.touch) e.preventDefault()
    },
    onClickCapture(e: MouseEvent<HTMLDivElement>) {
      if (!swallowClick.current) return
      swallowClick.current = false
      // The keyboard's click has no count.
      if (e.detail === 0) return
      e.preventDefault()
      e.stopPropagation()
    },
  }

  return { drag, cancel, handlers }
}
