// Satori draws these, not a browser: <Image> has nothing to do here.
/* eslint-disable @next/next/no-img-element */
import { readFile } from 'node:fs/promises'
import { basename, join } from 'node:path'

import { ImageResponse } from 'next/og'
import type { ReactNode } from 'react'
import sharp from 'sharp'

import { domain } from './domain'
import { measure } from './hanging'
import type { Project } from './project-schema'
import { SILHOUETTES, type SilhouetteName } from './silhouettes'
import { naturalWidth } from './stretch'

// The pictures other places show of this site: link previews and icons. The
// same board as the pages (globals.css, light theme), drawn once at build.

export const ogSize = { width: 1200, height: 630 }

const BOARD = '#1a69a4'
const CONTOUR = '#134c7a'
const CAST = '#08304f'
const INK = '#ffffff'

const font = (file: string) =>
  readFile(join(process.cwd(), 'assets/fonts', file))

// Both faces draw Bulgarian Cyrillic by default, which matters here because
// Satori ignores `lang` and OpenType locl. It has no width axis either, so
// the display face is a cut at 100%.
const fontsPromise = Promise.all([
  font('ScienceGothic-ExtraBold.ttf'),
  font('SofiaSans-Medium.ttf'),
]).then(([display, text]) => [
  {
    name: 'Display',
    data: display,
    weight: 800 as const,
    style: 'normal' as const,
  },
  { name: 'Text', data: text, weight: 500 as const, style: 'normal' as const },
])

const dataUri = (type: string, data: Buffer) =>
  `data:${type};base64,${data.toString('base64')}`

const shapeUri = (name: SilhouetteName, box: string, fill: string) =>
  dataUri(
    'image/svg+xml',
    Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}"><path fill="${fill}" d="${SILHOUETTES[name].d}"/></svg>`,
    ),
  )

// The cover's own file, as PNG: Satori reads no WebP. The import only knows
// the built address (/_next/static/media/cover.<hash>.webp), and the file
// stands in the project's folder under the same name.
async function screenshot(p: Project, width: number) {
  if (!p.cover) return undefined
  const built = basename(p.cover.src.src)
  const file = `${built.split('.')[0]}.${built.split('.').at(-1)}`
  const png = await sharp(
    join(process.cwd(), 'src/content/projects', p.slug, file),
  )
    .resize(Math.round(width * 2))
    .png()
    .toBuffer()
  return dataUri('image/png', png)
}

// Lines of the display face, one size for all of them: the longest one fills
// `width`, unless that makes them larger than `most`.
function Lines({
  lines,
  width,
  most = 200,
}: {
  lines: string[]
  width: number
  most?: number
}) {
  const longest = Math.max(...lines.map(naturalWidth))
  const size = Math.min(most, width / longest)
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        fontFamily: 'Display',
        fontSize: size,
        lineHeight: 1.04,
        marginLeft: -0.05 * size,
        whiteSpace: 'nowrap',
      }}
    >
      {lines.map((line) => (
        <div key={line}>{line}</div>
      ))}
    </div>
  )
}

function Board({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        display: 'flex',
        background: BOARD,
        color: INK,
        fontFamily: 'Text',
      }}
    >
      {children}
    </div>
  )
}

const PAD = 64
const WORDS = 540

export async function projectOgImage(p: Project, siteHost: string) {
  // The hanging, as large as the right half takes.
  const { spot, x, y, w, h } = measure(p)
  const scale = Math.min(540 / w, 540 / h)
  const shot = spot && (await screenshot(p, spot.w * scale))
  const fonts = await fontsPromise
  return new ImageResponse(
    <Board>
      <img
        alt=""
        src={shapeUri(p.silhouette, `${x} ${y} ${w} ${h}`, CONTOUR)}
        width={w * scale}
        height={h * scale}
        style={{
          position: 'absolute',
          left: 1184 - w * scale,
          top: (630 - h * scale) / 2,
        }}
      />
      {spot && shot && p.cover && (
        <img
          alt=""
          src={shot}
          width={spot.w * scale}
          height={(spot.w * scale * p.cover.src.height) / p.cover.src.width}
          style={{
            position: 'absolute',
            left: 1184 - w * scale + (spot.x - x) * scale,
            top: (630 - h * scale) / 2 + (spot.y - y) * scale,
            borderRadius: p.cover.frame === 'phone' ? 18 : 5,
            boxShadow: `9px 11px 0 0 ${CAST}`,
            transform: `rotate(${spot.tilt}deg)`,
          }}
        />
      )}
      <div
        style={{
          width: WORDS + PAD,
          padding: `${PAD}px 0 ${PAD - 8}px ${PAD}px`,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <Lines
            lines={['онова за', ...p.za.split(' ')]}
            width={WORDS}
            most={104}
          />
          <div style={{ fontSize: 34, lineHeight: 1.3, marginTop: 26 }}>
            {p.pitch}
          </div>
        </div>
        <div style={{ fontSize: 30 }}>
          {p.links.live ? domain(p.links.live) : siteHost}
        </div>
      </div>
    </Board>,
    { ...ogSize, fonts },
  )
}

// The site's own card. `line` is what it says under the name.
export async function siteOgImage(
  projects: readonly Project[],
  line = 'Малки и големи приложения и сайтове. Всяко е за нещо.',
) {
  const fonts = await fontsPromise
  const shapes = projects.map((p) => p.silhouette)
  const each = 1240 / Math.max(1, Math.ceil(shapes.length / 2)) - 22
  return new ImageResponse(
    <Board>
      <div
        style={{
          position: 'absolute',
          left: -10,
          top: 352,
          width: 1262,
          display: 'flex',
          flexWrap: 'wrap',
          gap: 22,
        }}
      >
        {shapes.map((name) => (
          <img
            key={name}
            alt=""
            src={shapeUri(
              name,
              `0 0 ${SILHOUETTES[name].w} ${SILHOUETTES[name].h}`,
              CONTOUR,
            )}
            width={each}
            height={176}
            style={{ objectFit: 'contain' }}
          />
        ))}
      </div>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          padding: `36px ${PAD}px`,
        }}
      >
        <Lines lines={['онова за']} width={1010} />
        <div style={{ fontSize: 42, marginTop: 26 }}>{line}</div>
      </div>
    </Board>,
    { ...ogSize, fonts },
  )
}

// The mark: "за", the brand's own preposition, in the display face.
export async function markImage(px: number, scale = 0.86) {
  const fonts = await fontsPromise
  const size = (px * scale) / naturalWidth('за')
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: BOARD,
        color: INK,
        fontFamily: 'Display',
        fontSize: size,
        lineHeight: 1,
        // Its letters stand low in their line.
        paddingBottom: size * 0.12,
      }}
    >
      за
    </div>,
    { width: px, height: px, fonts },
  )
}
