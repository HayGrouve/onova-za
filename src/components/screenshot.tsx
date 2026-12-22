import type { StaticImageData } from 'next/image'

import { resized } from '@/generated/screenshots'

import { PreloadPicture } from './preload-picture'

// Of two pictures in one place, the one for a phone and the one for the rest
// (hanging.module.css shows it). A lazy one that is hidden is never fetched;
// an eager one would be, so where it does not show it is this blank.
const PHONE = '(max-width: 39.99rem)'
const SHOWN = {
  phone: { at: PHONE, not: `not all and ${PHONE}` },
  wide: { at: `not all and ${PHONE}`, not: PHONE },
}
const BLANK =
  'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='

const srcSetOf = (src: string) =>
  resized[src]?.map((file) => `${file.src} ${file.width}w`).join(', ')

// For a lazy picture that a phone shows on its first screen: asks for it
// there and nowhere else. Render it after the hero, whose picture goes first.
export function PreloadOnPhone({
  src,
  sizes,
}: {
  src: StaticImageData
  sizes: string
}) {
  const srcSet = srcSetOf(src.src)
  if (!srcSet) return null
  return (
    <PreloadPicture
      type="image/avif"
      srcSet={srcSet}
      sizes={sizes}
      media={SHOWN.phone.at}
    />
  )
}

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
  only,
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
  // For a place that holds two and shows one, with a className that hides it.
  only?: 'phone' | 'wide'
  className?: string
}) {
  // Added while `next dev` runs: whole until it starts again.
  const srcSet = srcSetOf(src)
  if (!srcSet && process.env.NODE_ENV === 'production') {
    throw new Error(`${src} has no resized files`)
  }
  return (
    <picture className={className ? `contents ${className}` : 'contents'}>
      {eager && srcSet && (
        <PreloadPicture
          type="image/avif"
          srcSet={srcSet}
          sizes={sizes}
          media={only && SHOWN[only].at}
        />
      )}
      {eager && only && <source media={SHOWN[only].not} srcSet={BLANK} />}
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
