import { useEffect } from 'react'

import type { DrawerGroup } from '@/lib/app-drawer'

// The icons are fetched once the page has loaded and has nothing better to
// do, so the drawer opens with them in place and the page never waits.
export function useIconsAhead(groups: readonly DrawerGroup[]) {
  useEffect(() => {
    let idle: number | undefined
    const fetchAll = () => {
      for (const { icon } of groups.flatMap((group) => group.items)) {
        const image = new Image()
        image.fetchPriority = 'low'
        image.src = icon
      }
    }
    const whenIdle = () => {
      // Not every Safari has it.
      if ('requestIdleCallback' in window)
        idle = window.requestIdleCallback(fetchAll)
      else fetchAll()
    }
    if (document.readyState === 'complete') whenIdle()
    else window.addEventListener('load', whenIdle, { once: true })
    return () => {
      window.removeEventListener('load', whenIdle)
      if (idle !== undefined) window.cancelIdleCallback(idle)
    }
  }, [groups])
}
