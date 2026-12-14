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
} from 'react'

import { coverTransitionName } from './cover-name'

// A cover's transition name must be unique on a page, and the home page
// shows a project twice: on the stage and on its card. So one of the two
// holds the name at a time. The card has it, until you press the stage's own
// "Повече": then the stage takes it, and it is the stage that grows into the
// project page's cover.
//
// Without a <CoverOwner> above them (every other page) cards always hold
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

// Around the well of a ProjectCard.
export function CardCover({
  slug,
  children,
}: {
  slug: string
  children: ReactNode
}) {
  const lent = use(CoverOwnerContext)?.staged === slug
  return (
    // Keyed, so giving the name away is an unmount: React (in development)
    // keeps a list of mounted names and only takes one off it when its
    // <ViewTransition> goes. By then the page is on its way out.
    <ViewTransition
      key={lent ? 'lent' : 'own'}
      name={lent ? undefined : coverTransitionName(slug)}
      share="morph"
      default="none"
    >
      {children}
    </ViewTransition>
  )
}

// Around the stage's panel for one project.
export function StageCover({
  slug,
  children,
}: {
  slug: string
  children: ReactNode
}) {
  const staged = use(CoverOwnerContext)?.staged
  return (
    <ViewTransition
      name={staged === slug ? coverTransitionName(slug) : undefined}
      share="morph"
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
  ...props
}: ComponentProps<typeof Link> & { slug: string }) {
  const owner = use(CoverOwnerContext)
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    // A click that opens another tab leaves this page as it is.
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      return
    }
    owner?.stage(slug)
  }
  return <Link {...props} onClick={onClick} />
}
