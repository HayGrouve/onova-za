import { clampChroma, formatHex } from 'culori'
import { ImageResponse } from 'next/og'

import { SHORTCUT_ICON_PX } from '@/lib/app-drawer'
import type { Project } from '@/lib/project-schema'

import { GLYPHS } from './glyphs'

// The colours of the lit tile in the light theme (project-icon.module.css),
// as hex: the image renderer reads no oklch().
const hex = (l: number, c: number, h: number) =>
  formatHex(clampChroma({ mode: 'oklch', l, c, h }, 'oklch'))

// A project's icon tile as a picture. The colour runs to every edge and the
// glyph stays in the middle half, so a phone can cut any shape out of it.
export function shortcutIcon({ icon, hue }: Pick<Project, 'icon' | 'hue'>) {
  const Glyph = GLYPHS[icon]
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
      <Glyph
        weight="duotone"
        color={hex(0.27, 0.07, hue)}
        width={px / 2}
        height={px / 2}
      />
    </div>,
    { width: px, height: px },
  )
}
