'use client'

import { type ReactNode, useEffect, useRef, useState } from 'react'

import styles from './project.module.css'

// A phone-only bar that keeps the project's action in reach. It shows once
// the header's own action has scrolled away and goes again when the closing
// one arrives, so there is always exactly one on screen. An
// IntersectionObserver watches both; nothing listens to scroll. Hidden, it
// is inert: out of the tab order and the accessibility tree.
export function StickyCta({ children }: { children: ReactNode }) {
  const bar = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const page = bar.current?.parentElement
    const first = page?.querySelector('[data-cta="hero"]')
    const last = page?.querySelector('[data-cta="closing"]')
    if (!first || !last) return

    // The sticky header covers the top of the screen.
    const header = parseFloat(
      getComputedStyle(document.documentElement).scrollPaddingTop,
    )
    let passedFirst = false
    let reachedLast = false
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const above =
            entry.boundingClientRect.top < (entry.rootBounds?.top ?? 0)
          if (entry.target === first) {
            passedFirst = !entry.isIntersecting && above
          } else {
            reachedLast = entry.isIntersecting || above
          }
        }
        setShown(passedFirst && !reachedLast)
      },
      { rootMargin: `-${Number.isFinite(header) ? header : 0}px 0px 0px 0px` },
    )
    observer.observe(first)
    observer.observe(last)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={bar}
      className={styles.sticky}
      data-shown={shown ? '' : undefined}
      inert={!shown}
    >
      {children}
    </div>
  )
}
