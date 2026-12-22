import { accent } from '@/lib/accent'
import type { ProjectIcon as ProjectIconName } from '@/lib/project-icons'

import { GLYPHS } from './glyphs'
import styles from './project-icon.module.css'

// The project's icon tile. Decoration only: whatever holds it carries the
// name. Its size comes from --project-icon-size (3.5rem when not set).
export function ProjectIcon({
  icon,
  hue,
}: {
  icon: ProjectIconName
  hue: number
}) {
  const Glyph = GLYPHS[icon]
  return (
    <span {...accent(hue)} className={styles.tile} aria-hidden="true">
      <Glyph weight="duotone" />
    </span>
  )
}
