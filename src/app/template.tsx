'use client'

import { type ReactNode, useEffect, useState } from 'react'

// Whether the next page to arrive fades in. Not the first one: it is what
// the server sent, and nothing should wait for it. And not one the browser's
// Back brings: it was here already, and a phone may have just slid it in.
let fade = false

if (typeof window !== 'undefined') {
  // Capture, so it is heard before the router acts on the same event.
  window.addEventListener('popstate', () => (fade = false), { capture: true })
  window.addEventListener('click', () => (fade = true), { capture: true })
}

// A template remounts on every navigation, so the new page fades in on its
// own, live. It is not a <ViewTransition>: for that the browser photographs
// the whole page, five thousand pixels of it, twice, and on a slow machine
// that was half the wait before a pressed screen began to lift (board/
// hanging.tsx). Only what travels is photographed.
export default function Template({ children }: { children: ReactNode }) {
  const [fades] = useState(() => fade)
  // Its own work is done; a page that arrives with no click stands still.
  useEffect(() => {
    fade = false
  }, [])
  return <div className={fades ? 'page-in' : undefined}>{children}</div>
}
