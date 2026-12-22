import { clampChroma, formatHex } from 'culori'
import { ImageResponse } from 'next/og'

import { SHORTCUT_ICON_PX } from '@/lib/app-drawer'
import type { Project } from '@/lib/project-schema'

import { glyph } from './glyph'

// The colours of the lit tile in the light theme (project-icon.module.css),
// as hex: the image renderer reads no oklch().
const hex = (l: number, c: number, h: number) =>
  formatHex(clampChroma({ mode: 'oklch', l, c, h }, 'oklch'))

// A project's icon tile as a picture. The colour runs to every edge and the
// glyph stays in the middle, so a phone can cut any shape out of it.
export function shortcutIcon({
  silhouette,
  hue,
}: Pick<Project, 'silhouette' | 'hue'>) {
  const { viewBox, d } = glyph(silhouette)
  const px = SHORTCUT_ICON_PX
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: `linear-gradient(150deg, ${hex(0.92, 0.08, hue)}, ${hex(0.78, 0.14, hue)})`,
      }}
    >
      <svg viewBox={viewBox} width={px * 0.85} height={px * 0.85}>
        <path d={d} fill={hex(0.27, 0.07, hue)} />
      </svg>
    </div>,
    { width: px, height: px },
  )
}
