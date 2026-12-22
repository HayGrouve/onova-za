'use client'

import { type ReactNode, useEffect, useRef } from 'react'

// A pendulum let go at 1.8 degrees.
const SWING = [0, 1.8, -1.2, 0.6, -0.25, 0].map((deg, i) => ({
  rotate: `${deg}deg`,
  offset: [0, 0.16, 0.38, 0.6, 0.8, 1][i],
  easing: 'ease-in-out',
}))

// What a screen hangs from. Point at the thing around it ([data-hangs]) and
// it swings once and settles. It is let go, not held: leaving does not stop
// it, and pointing again while it swings does not start it over. Only a mouse
// points; without JavaScript it hangs still.
export function Nail({
  className,
  children,
}: {
  className?: string
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const nail = ref.current
    const thing = nail?.closest('[data-hangs]')
    if (!nail || !thing) return
    const swing = (e: Event) => {
      if (
        (e as PointerEvent).pointerType === 'mouse' &&
        nail.checkVisibility() &&
        nail.getAnimations().length === 0 &&
        !matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        nail.animate(SWING, 1000)
      }
    }
    thing.addEventListener('pointerenter', swing)
    return () => thing.removeEventListener('pointerenter', swing)
  }, [])
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}
