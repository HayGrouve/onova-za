'use client'

import { preload } from 'react-dom'

// Asks for a picture in the <head>, before the browser reaches its <img>.
// A client component, so it runs only where the picture is really shown: the
// server would ask for every screen the hero holds, not just the first.
export function PreloadPicture({
  type,
  srcSet,
  sizes,
  media,
}: {
  type: string
  srcSet: string
  sizes: string
  // Only where this holds.
  media?: string
}) {
  // With a srcset the address itself is never used; React only wants one.
  preload(srcSet.split(' ')[0], {
    as: 'image',
    type,
    imageSrcSet: srcSet,
    imageSizes: sizes,
    media,
    fetchPriority: 'high',
  })
  return null
}
