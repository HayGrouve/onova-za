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

import type { ProjectIcon } from '@/lib/project-icons'

// Every icon a project can pick, by its name in lib/project-icons. A name
// added there and not here fails the typecheck.
export const GLYPHS: Record<
  ProjectIcon,
  ComponentType<{
    weight?: 'duotone'
    color?: string
    width?: number
    height?: number
  }>
> = {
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
