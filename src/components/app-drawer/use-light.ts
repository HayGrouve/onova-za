import {
  type PointerEvent,
  type RefObject,
  useEffect,
  useRef,
  useState,
} from 'react'

import type { DrawerItem } from '@/lib/app-drawer'
import type { Hue } from '@/lib/project-schema'

import { calm } from './gesture'

// The project you point at lights its own corner of the glass, in its own
// colour. Where the glow sits and what it does on a launch go through style,
// like a drag.

// The middle of a project's icon, measured from the sheet's top left corner.
function iconCentre(sheet: HTMLElement, app: HTMLElement) {
  const from = sheet.getBoundingClientRect()
  const icon = (
    app.querySelector('[data-project-icon]') ?? app
  ).getBoundingClientRect()
  return {
    x: icon.left + icon.width / 2 - from.left,
    y: icon.top + icon.height / 2 - from.top,
    width: from.width,
    height: from.height,
  }
}

// Gives the light a project's colour. Without one it goes grey and keeps the
// hue it had, so on its way there it passes through no other colour.
function dye(light: HTMLElement, name: '--h' | '--spot-h', hue: Hue) {
  light.style.setProperty('--dye', hue === 'none' ? '0' : '1')
  if (hue !== 'none') light.style.setProperty(name, String(hue))
}

export type Pointed = { item: DrawerItem; place: string }

export function useLight(sheetRef: RefObject<HTMLDivElement | null>) {
  const lightRef = useRef<HTMLDivElement>(null)
  const burstRef = useRef<HTMLSpanElement>(null)
  // The project being pointed at: by a mouse over it, a finger on it or the
  // keyboard's focus. It finishes the phrase in the header.
  // The same project can stand in two places, so the place is part of it.
  const [pointed, setPointed] = useState<Pointed | null>(null)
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
    point(item: DrawerItem, place: string, at?: HTMLElement) {
      window.clearTimeout(linger.current)
      if (lightRef.current) dye(lightRef.current, '--spot-h', item.hue)
      const sheet = sheetRef.current
      if (at && sheet) {
        const { x, y } = iconCentre(sheet, at)
        aim(x, y)
      }
      setPointed({ item, place })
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
      dye(ring, '--h', item.hue)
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
