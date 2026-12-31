import type { CSSProperties } from 'react'

import type { Hue } from './project-schema'

// Spread on any element that should take a project's colour:
// <div {...accent(p.hue)}>. globals.css recomputes --fill and --tint there.
// Without a hue they stay what they are around it, the colour of the text.
export const accent = (hue: Hue) =>
  hue === 'none'
    ? {}
    : { 'data-accent': '', style: { '--h': hue } as CSSProperties }
