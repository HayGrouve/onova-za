'use client'

import { type ReactNode, ViewTransition, useSyncExternalStore } from 'react'

import { fly } from './flight'

// The project whose screen flies on the page change that has just begun: the
// one whose page you go to, or else the one whose page you leave. Two pages
// can show more of the same screens (the home page and /en), and each would
// get a picture of its own that crosses the page over this one.
let flying: string | undefined
const watchers = new Set<() => void>()
const slugOf = (path: string) => /^\/proekti\/([^/]+)\/?$/.exec(path)?.[1]

if (typeof window !== 'undefined') {
  // Capture, so the screens know before the router acts on the same click.
  window.addEventListener(
    'click',
    (e) => {
      const link = e.target instanceof Element && e.target.closest('a')
      if (!link) return
      flying = slugOf(link.pathname) ?? slugOf(location.pathname)
      watchers.forEach((tell) => tell())
    },
    { capture: true },
  )
}
const watch = (tell: () => void) => {
  watchers.add(tell)
  return () => void watchers.delete(tell)
}

// Around a project's screen. It carries the project's name through a page
// change, so the browser lifts it off the board and sets it down as the cover
// of the project's page, and puts it back on the way home. The name must be
// unique on a page: show the screen of a project once.
//
// globals.css has the two motions: a screen is lifted onto a page (`lift`)
// and drops back onto the board (`drop`).
export function HungScreen({
  slug,
  role,
  children,
}: {
  slug: string
  role: 'board' | 'cover'
  children: ReactNode
}) {
  const flies = useSyncExternalStore(
    watch,
    () => flying === slug,
    () => false,
  )
  return (
    <ViewTransition
      name={`cover-${slug}`}
      share={!flies ? 'none' : role === 'cover' ? 'lift' : 'drop'}
      onShare={fly}
      default="none"
    >
      {children}
    </ViewTransition>
  )
}
