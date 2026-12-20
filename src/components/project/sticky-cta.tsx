'use client'

import { type ReactNode, useEffect, useRef, useState } from 'react'

import styles from './project.module.css'

// Further than any page is long: a root stretched this far one way turns
// "is it on screen" into "has the page got this far".
const FAR = '99999px'

// A phone-only bar that keeps the project's action in reach. It shows once
// the header's own action has scrolled away and goes again when the closing
// one arrives, so there is always exactly one on screen. Nothing listens to
// scroll: two IntersectionObservers each watch a line.
//
// Both roots are stretched past the end of the page on one side, so each
// answer depends only on where the page is, never on how it got there. A
// jump (an anchor, the End key, Back with the scroll restored) can carry a
// button from below the screen to above it without ever showing it; watching
// the screen alone would miss that and leave the bar over the footer.
//
// Hidden, the bar is inert: out of the tab order and the accessibility tree.
export function StickyCta({ children }: { children: ReactNode }) {
  const bar = useRef<HTMLDivElement>(null)
  const [passedFirst, setPassedFirst] = useState(false)
  const [reachedLast, setReachedLast] = useState(false)
  const shown = passedFirst && !reachedLast

  useEffect(() => {
    const page = bar.current?.parentElement
    const first = page?.querySelector('[data-cta="hero"]')
    const last = page?.querySelector('[data-cta="closing"]')
    if (!first || !last) return

    // The sticky header covers the top of the screen.
    const padding = parseFloat(
      getComputedStyle(document.documentElement).scrollPaddingTop,
    )
    const header = Number.isFinite(padding) ? padding : 0

    // From under the header down past the end of the page: the header's
    // action is in it until it has gone up and out of sight.
    const leaving = new IntersectionObserver(
      (entries) => setPassedFirst(!entries.at(-1)?.isIntersecting),
      { rootMargin: `-${header}px 0px ${FAR} 0px` },
    )
    // From the bottom of the screen up past the start of the page: the
    // closing action is in it once it is on screen, and stays in it for
    // everything after (the footer included).
    const arriving = new IntersectionObserver(
      (entries) => setReachedLast(Boolean(entries.at(-1)?.isIntersecting)),
      { rootMargin: `${FAR} 0px 0px 0px` },
    )
    leaving.observe(first)
    arriving.observe(last)
    return () => {
      leaving.disconnect()
      arriving.disconnect()
    }
  }, [])

  return (
    <div
      ref={bar}
      className={styles.sticky}
      // The app drawer's tab steps out of the way while this bar is up
      // (app-drawer.module.css looks for these two).
      data-sticky-cta=""
      data-shown={shown ? '' : undefined}
      inert={!shown}
    >
      {children}
    </div>
  )
}
