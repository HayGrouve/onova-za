'use client'

import Link from 'next/link'
import {
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
  ViewTransition,
  createContext,
  use,
  useState,
  useSyncExternalStore,
} from 'react'

import { fly } from './flight'

// A screen carries its project's name through a page change, so the browser
// lifts it off the board and sets it down as the cover of the project's
// page, and hangs it back on the way home.
//
// The name must be unique on a page, and the home page hangs a project
// twice: on the hero's stage and on the board below. The one on the board
// has it, until you press the stage's own link: then the stage takes it.
// Without a <CoverOwner> above them (every other page) screens always hold
// their names.
const CoverOwnerContext = createContext<{
  // The project whose name the stage holds.
  staged: string | null
  stage: (slug: string) => void
} | null>(null)

export function CoverOwner({ children }: { children: ReactNode }) {
  const [staged, stage] = useState<string | null>(null)
  return (
    <CoverOwnerContext value={{ staged, stage }}>{children}</CoverOwnerContext>
  )
}

// The project whose screen flies on the page change that has just begun: the
// one whose page you go to, or else the one whose page you leave. Two pages
// can hang more of the same screens (the board, and "Още онова за"), and each
// would get a picture of its own that crosses the page over this one.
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

// Around the screen of a <Hanging>. globals.css has the two motions: a
// screen is lifted onto a page (`lift`) and drops onto an outline (`drop`).
export function HungScreen({
  slug,
  role,
  children,
}: {
  slug: string
  role: 'board' | 'stage' | 'cover'
  children: ReactNode
}) {
  const staged = use(CoverOwnerContext)?.staged === slug
  const named = role === 'stage' ? staged : !staged
  const flies = useSyncExternalStore(
    watch,
    () => flying === slug,
    () => false,
  )
  return (
    // Keyed, so giving the name away is an unmount: React (in development)
    // keeps a list of mounted names and only takes one off it when its
    // <ViewTransition> goes. By then the page is on its way out.
    <ViewTransition
      key={named ? 'named' : 'lent'}
      name={named ? `cover-${slug}` : undefined}
      share={!flies ? 'none' : role === 'cover' ? 'lift' : 'drop'}
      onShare={fly}
      default="none"
    >
      {children}
    </ViewTransition>
  )
}

// The stage's link to its project page. The click hands the name to the
// stage before the navigation starts: an update from a click is committed
// ahead of the transition the router then begins.
export function StageLink({
  slug,
  onLift,
  ...props
}: ComponentProps<typeof Link> & { slug: string; onLift?: () => void }) {
  const owner = use(CoverOwnerContext)
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    // A click that opens another tab leaves this page as it is.
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      return
    }
    onLift?.()
    owner?.stage(slug)
  }
  return <Link {...props} onClick={onClick} />
}
