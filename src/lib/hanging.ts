import type { Project } from './project-schema'
import { SILHOUETTES } from './silhouettes'

// How far down a shape's own paint goes: the lowest point its path visits.
// Paths are absolute and their last number is always a y, except for H.
export const baseOf = (d: string) =>
  Math.max(
    ...[...d.matchAll(/([MLACQV])([^A-Z]+)/g)].map(([, , numbers]) =>
      Number(
        numbers
          .trim()
          .split(/[\s,]+/)
          .at(-1),
      ),
    ),
  )

// The box a hanging takes: its shape, and whatever of the screen sticks out
// of it. All in the shape's own units, so one width scales the lot.
export function measure(p: Pick<Project, 'cover' | 'silhouette'>) {
  const shape = SILHOUETTES[p.silhouette]
  if (!p.cover) return { shape, x: 0, y: 0, w: shape.w, h: shape.h }
  const spot = p.cover.frame === 'phone' ? shape.phone : shape.wide
  const height = (spot.w * p.cover.src.height) / p.cover.src.width
  const x = Math.min(0, spot.x)
  const y = Math.min(0, spot.y)
  const w = Math.max(shape.w, spot.x + spot.w) - x
  const h = Math.max(shape.h, spot.y + height) - y
  return { shape, spot, x, y, w, h }
}
