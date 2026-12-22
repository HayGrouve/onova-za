import type { StaticImageData } from 'next/image'

import { resized } from '@/generated/screenshots'

import { PreloadPicture } from './preload-picture'

// A project's screenshot, in the size its place needs. Not next/image: the
// sizes are made before the build (scripts/screenshots.mjs), so they are
// plain static files and nothing has to resize them later. It keeps what
// next/image did: a srcset, the true proportions before it loads, lazy unless
// it is `eager`, and an eager one is asked for in the <head>.
//
// A browser without AVIF gets the screenshot itself, as WebP.
export function Screenshot({
  src: { src, width, height },
  alt,
  sizes,
  eager = false,
  decoding = 'async',
  className,
}: {
  src: StaticImageData
  alt: string
  // How wide it is shown, for the browser to pick a file.
  sizes: string
  eager?: boolean
  // `sync` draws it together with the page around it: a picture still being
  // decoded would leave its outline empty for a frame when it lands there.
  decoding?: 'async' | 'sync'
  // For a place that holds two and shows one.
  className?: string
}) {
  const files = resized[src]
  if (!files && process.env.NODE_ENV === 'production') {
    throw new Error(`${src} has no resized files`)
  }
  // Added while `next dev` runs: whole until it starts again.
  const srcSet = files?.map((file) => `${file.src} ${file.width}w`).join(', ')
  return (
    <picture className={className ? `contents ${className}` : 'contents'}>
      {eager && srcSet && (
        <PreloadPicture type="image/avif" srcSet={srcSet} sizes={sizes} />
      )}
      {srcSet && <source type="image/avif" srcSet={srcSet} sizes={sizes} />}
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={eager ? 'eager' : 'lazy'}
        decoding={decoding}
        fetchPriority={eager ? 'high' : undefined}
      />
    </picture>
  )
}
