import {
  ArmchairIcon,
  BuildingsIcon,
  CakeIcon,
  CoffeeIcon,
  CookingPotIcon,
  FlowerIcon,
  MicrophoneIcon,
  ReceiptIcon,
  SquaresFourIcon,
  TentIcon,
  UsersThreeIcon,
} from '@phosphor-icons/react/dist/ssr'
import type { ComponentType } from 'react'

import { accent } from '@/lib/accent'
import type { ProjectIcon as ProjectIconName } from '@/lib/project-icons'

import styles from './project-icon.module.css'

// Every icon a project can pick, by its name in lib/project-icons. A name
// added there and not here fails the typecheck.
const GLYPHS: Record<ProjectIconName, ComponentType<{ weight?: 'duotone' }>> = {
  receipt: ReceiptIcon,
  buildings: BuildingsIcon,
  'cooking-pot': CookingPotIcon,
  tent: TentIcon,
  coffee: CoffeeIcon,
  'users-three': UsersThreeIcon,
  microphone: MicrophoneIcon,
  cake: CakeIcon,
  armchair: ArmchairIcon,
  flower: FlowerIcon,
  'squares-four': SquaresFourIcon,
}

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
