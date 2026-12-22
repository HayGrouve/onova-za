import { useEffect, useEffectEvent } from 'react'

// Back, while the drawer is open, is for the drawer and not for the page
// under it.
//
// On Android that is what CloseWatcher is for: the back button and the back
// gesture ask it before they touch the history, and so does the close
// gesture of a screen reader. (Escape does too, on a computer, but the
// drawer's own handler has already taken that key.) Chrome 126, Firefox 149
// and Safari 27.3 have it.
//
// The Back button of a computer's browser is not a close request anywhere,
// and an older phone has no CloseWatcher. There the step back is called off
// as it starts, which the browser allows only between pages the router went
// between, after a touch or a key. Over a full page load, or out of the site,
// Back is Back. Nothing is ever put into the history: an entry of our own
// would have to be taken out again behind the router, and would be left over
// whenever something else moves first.

// Neither is in TypeScript's DOM library yet.
type Watcher = EventTarget & { destroy: () => void }
type NavigateEvent = Event & {
  navigationType: string
  destination: { index: number }
}
type Navigation = EventTarget & { currentEntry: { index: number } | null }
type Browser = {
  CloseWatcher?: new () => Watcher
  navigation?: Navigation
}

export function useBack(active: boolean, onBack: () => void) {
  const back = useEffectEvent(onBack)

  useEffect(() => {
    if (!active) return
    const { CloseWatcher, navigation } = window as unknown as Browser

    let watcher: Watcher | undefined
    // A watcher is good for one request; Подреди takes one and the drawer
    // stays, so there is always a next one.
    const watch = () => {
      if (!CloseWatcher) return
      watcher = new CloseWatcher()
      watcher.addEventListener('close', () => {
        watch()
        back()
      })
    }
    watch()

    const onNavigate = (e: Event) => {
      const { navigationType, destination } = e as NavigateEvent
      const here = navigation?.currentEntry?.index ?? 0
      if (navigationType !== 'traverse' || destination.index >= here) return
      if (!e.cancelable) return
      e.preventDefault()
      back()
    }
    navigation?.addEventListener('navigate', onNavigate)

    return () => {
      watcher?.destroy()
      navigation?.removeEventListener('navigate', onNavigate)
    }
  }, [active])
}
