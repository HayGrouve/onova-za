import { DesktopIcon, HammerIcon, InfoIcon } from '@phosphor-icons/react'
import Link from 'next/link'
import type { MouseEvent, PointerEvent } from 'react'

import type { DrawerItem } from '@/lib/app-drawer'

import styles from './app-drawer.module.css'
import { ProjectIcon } from './project-icon'

// How long a finger's choice stays on the sheet after it lifts (ms).
const LINGER_MS = 900
// Between one project and the next the focus is nowhere for a moment, and the
// dialog's focus trap takes a node removed just then for a lost focus: it
// would put it back on the sheet, and Tab would never pass the first project.
// So what the focus pointed at goes a beat after it.
const BLUR_MS = 60

// One project: its icon and, under it, its за-фраза. What is live opens
// where it lives, in a new tab, so the drawer stays ready behind it. What is
// not goes to its page here and closes the drawer.
export function AppLink({
  item,
  pointed,
  fresh,
  small,
  onPoint,
  onUnpoint,
  onOpen,
  onOpenAside,
}: {
  item: DrawerItem
  pointed: boolean
  // It has news you have not been shown.
  fresh?: boolean
  // In the row of the last opened: only the icon and the word.
  small?: boolean
  // With the link itself when the light should move to its icon.
  onPoint: (at?: HTMLElement) => void
  onUnpoint: (after?: number) => void
  onOpen: (app: HTMLElement) => void
  // Opened in a tab of its own, with the middle button or a key held.
  onOpenAside: () => void
}) {
  // A mouse points by being over it, a finger by pressing it (and the
  // choice lingers a moment after it lifts), the keyboard by its focus.
  const props = {
    'aria-label': fresh ? `${item.actionLabel}, ново` : item.actionLabel,
    'data-app': '',
    'data-pointed': pointed ? '' : undefined,
    className: styles.app,
    // A mouse that drags an icon drags the sheet.
    draggable: false,
    onPointerEnter: (e: PointerEvent<HTMLAnchorElement>) => {
      if (e.pointerType === 'mouse') onPoint()
    },
    onPointerLeave: (e: PointerEvent<HTMLAnchorElement>) => {
      if (e.pointerType === 'mouse') onUnpoint()
    },
    onPointerDown: (e: PointerEvent<HTMLAnchorElement>) => {
      if (e.pointerType !== 'mouse') onPoint(e.currentTarget)
    },
    onPointerUp: (e: PointerEvent<HTMLAnchorElement>) => {
      if (e.pointerType !== 'mouse') onUnpoint(LINGER_MS)
    },
    onPointerCancel: (e: PointerEvent<HTMLAnchorElement>) => {
      if (e.pointerType !== 'mouse') onUnpoint(LINGER_MS)
    },
    onFocus: (e: { currentTarget: HTMLAnchorElement }) => {
      if (e.currentTarget.matches(':focus-visible')) onPoint(e.currentTarget)
    },
    onBlur: () => onUnpoint(BLUR_MS),
    onClick: (e: MouseEvent<HTMLAnchorElement>) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) onOpenAside()
      else onOpen(e.currentTarget)
    },
    onAuxClick: (e: MouseEvent<HTMLAnchorElement>) => {
      if (e.button === 1) onOpenAside()
    },
  }
  const inside = (
    <>
      <span className={styles.iconWrap}>
        <ProjectIcon silhouette={item.silhouette} hue={item.hue} />
        {!small && <StaysHere item={item} />}
        {fresh && (
          <span
            className={styles.fresh}
            title={item.news?.text}
            aria-hidden="true"
          >
            Ново
          </span>
        )}
      </span>
      <span className={styles.label}>{item.za}</span>
    </>
  )

  if (item.external) {
    return (
      <a href={item.href} target="_blank" rel="noopener noreferrer" {...props}>
        {inside}
      </a>
    )
  }
  return (
    <Link href={item.href} {...props}>
      {inside}
    </Link>
  )
}

// The small mark on the corner of a project that does not open from here,
// and why: it runs on a computer, or it is not out yet. The word is in the
// link's name and, for a mouse, in the mark's title.
function StaysHere({ item }: { item: DrawerItem }) {
  if (item.external) return null
  const unfinished = item.status === 'building' || item.status === 'experiment'
  return (
    <span className={styles.badge} title={item.hint} aria-hidden="true">
      {item.type === 'desktop' ? (
        <DesktopIcon weight="bold" />
      ) : unfinished ? (
        <HammerIcon weight="bold" />
      ) : (
        <InfoIcon weight="bold" />
      )}
    </span>
  )
}
