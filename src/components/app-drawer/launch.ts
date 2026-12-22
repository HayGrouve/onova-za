import { useSyncExternalStore } from 'react'

import { DRAWER_QUERY_PARAM } from '@/lib/app-drawer'
import {
  type DrawerMemory,
  NO_MEMORY,
  readDrawerMemory,
} from '@/lib/drawer-memory'

// Installed on a phone, the hub is a launcher: it starts with the drawer
// open. So does /?drawer=1, the start_url of the manifest.

type Launch = {
  // Open the drawer as the page starts.
  open: boolean
  // The drawer came first: it fills the phone, and its one way out says
  // where it leads, "Към сайта".
  launcher: boolean
  // What the drawer remembered as the page started.
  memory: DrawerMemory
}

const NO_LAUNCH: Launch = { open: false, launcher: false, memory: NO_MEMORY }

// Set once the drawer has opened by itself, so a reload inside the installed
// app does not put it back over the page you were reading.
const SEEN_KEY = 'onova-za:drawer-seen'

function seenThisSession() {
  try {
    return window.sessionStorage.getItem(SEEN_KEY) === '1'
  } catch {
    // Storage is blocked: the drawer opens on each load, which is the lesser
    // harm for a launcher.
    return false
  }
}

function isStandalone() {
  // iOS says it on navigator; everyone else through the media query.
  const nav: Navigator & { standalone?: boolean } = window.navigator
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    nav.standalone === true
  )
}

const askedInUrl = () =>
  new URLSearchParams(window.location.search).get(DRAWER_QUERY_PARAM) === '1'

// Read once per page load, before the query is cleaned off the URL. Moving
// between pages keeps this module, so it never opens the drawer again.
let launch: Launch | undefined

function readLaunch(): Launch {
  if (launch) return launch
  const asked = askedInUrl()
  const standalone = isStandalone()
  const open = asked || (standalone && !seenThisSession())
  launch = {
    open,
    launcher: asked || standalone,
    // Read here only if the drawer starts open; otherwise when it opens.
    memory: open ? readDrawerMemory() : NO_MEMORY,
  }
  return launch
}

// Nothing announces a change: the answer holds for the life of the page.
const subscribe = () => () => {}

export const useLaunch = () =>
  useSyncExternalStore(subscribe, readLaunch, () => NO_LAUNCH)

export function rememberLaunch() {
  if (!readLaunch().open) return
  try {
    window.sessionStorage.setItem(SEEN_KEY, '1')
  } catch {
    // See seenThisSession.
  }
}

// The query has done its job: a reload or a shared link should not open the
// drawer again. Everything else in the URL stays.
export function cleanUrl() {
  if (!askedInUrl()) return
  const url = new URL(window.location.href)
  url.searchParams.delete(DRAWER_QUERY_PARAM)
  // Null on purpose. Next's own replaceState copies its router state into
  // the entry and moves the router to the new URL; handed that state back,
  // it takes the call for one of its own and leaves the router on the old
  // URL, which it would write back later.
  window.history.replaceState(
    null,
    '',
    `${url.pathname}${url.search}${url.hash}`,
  )
}
