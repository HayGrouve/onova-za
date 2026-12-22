import { type RefObject, useLayoutEffect, useRef } from 'react'

import { calm } from './gesture'

// Things that change places slide to the new one. Call `mark` just before
// the change; after the next render every [data-tile] under the root moves
// from where it stood to where it stands. `from` says where one of them
// comes from when it is not where it stood: a finger has just let go of it.
export function useFlip(rootRef: RefObject<HTMLElement | null>) {
  const before = useRef<Map<string, DOMRect> | null>(null)

  const tiles = () => [
    ...(rootRef.current?.querySelectorAll<HTMLElement>('[data-tile]') ?? []),
  ]

  useLayoutEffect(() => {
    const was = before.current
    before.current = null
    if (!was || calm()) return
    for (const tile of tiles()) {
      const from = was.get(tile.dataset.tile ?? '')
      if (!from) continue
      const to = tile.getBoundingClientRect()
      const dx = from.left - to.left
      const dy = from.top - to.top
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) continue
      tile.animate([{ translate: `${dx}px ${dy}px` }, { translate: '0 0' }], {
        duration: 300,
        easing: 'cubic-bezier(0.3, 1.3, 0.6, 1)',
      })
    }
  })

  return function mark(from?: { slug: string; rect: DOMRect }) {
    before.current = new Map(
      tiles().map((tile) => [
        tile.dataset.tile ?? '',
        tile.getBoundingClientRect(),
      ]),
    )
    if (from) before.current.set(from.slug, from.rect)
  }
}
