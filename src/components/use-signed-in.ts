import { useEffect, useSyncExternalStore } from 'react'

import { isSignedIn } from '@/lib/akaunt-cookie'
import {
  readInitial,
  subscribeInitial,
  writeInitial,
} from '@/lib/akaunt-initial'

// Whether Clerk's cookie says you are signed in, read without loading Clerk.
// The server (and the static HTML) always says no; the browser decides once
// the page runs. Nothing announces a cookie change, so navigation (a
// re-render) and window focus re-read it.
export function useSignedIn() {
  return useSyncExternalStore(
    subscribe,
    () => isSignedIn(document.cookie),
    () => false,
  )
}

function subscribe(onChange: () => void) {
  window.addEventListener('focus', onChange)
  return () => window.removeEventListener('focus', onChange)
}

// The letter for the Акаунт disc, or '' when this browser has not seen your
// name yet (see lib/akaunt-initial). A letter left behind after signing out
// somewhere else is removed here.
export function useAkauntInitial() {
  const initial = useSyncExternalStore(subscribeInitial, readInitial, () => '')
  useEffect(() => {
    // Asked of the cookie itself: during hydration the hook above still
    // answers "signed out" for everyone.
    if (!isSignedIn(document.cookie)) writeInitial('')
  })
  return initial
}
