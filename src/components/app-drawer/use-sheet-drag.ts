import {
  type MouseEvent,
  type PointerEvent,
  type RefObject,
  useRef,
} from 'react'

import { calm, SLOP_PX } from './gesture'

// A flick down this fast (px per ms) closes the sheet from any height.
const FLICK = 0.5
// A finger that rested this long (ms) before letting go was not flicking.
const REST_MS = 80

type SheetDrag = {
  startY: number
  lastY: number
  lastT: number
  velocity: number
  height: number
}

// The sheet: drag it down to close it, by the handle and the header, or by
// the grid while the grid is scrolled to its top.
export function useSheetDrag(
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
      sheet.style.minHeight = ''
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
      // The buttons in the header stay buttons, and its field a field.
      if (e.target instanceof Element && e.target.closest('button, a, input')) {
        return
      }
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
