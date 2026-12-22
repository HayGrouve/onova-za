import { accent } from '@/lib/accent'
import type { SilhouetteName } from '@/lib/silhouettes'

import { glyph } from './glyph'
import styles from './project-icon.module.css'

// The project's icon tile: its own Контур on it. Decoration only: whatever
// holds it carries the name. Its size comes from --project-icon-size (3.5rem when not set).
export function ProjectIcon({
  silhouette,
  hue,
}: {
  silhouette: SilhouetteName
  hue: number
}) {
  const { viewBox, d } = glyph(silhouette)
  return (
    <span {...accent(hue)} className={styles.tile} aria-hidden="true">
      <svg viewBox={viewBox} fill="currentColor" focusable="false">
        <path d={d} />
      </svg>
    </span>
  )
}
