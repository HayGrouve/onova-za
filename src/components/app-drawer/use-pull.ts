import { type MouseEvent, type PointerEvent, useRef } from 'react'

import { SLOP_PX } from './gesture'

// How far up a finger pulls the tab before the drawer opens.
const PULL_PX = 32

// The tab: a tap opens the drawer, and so does pulling it up.
export function usePull(onOpen: () => void) {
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
