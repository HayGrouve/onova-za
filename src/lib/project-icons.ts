// Curated Phosphor icon names (kebab-case) for projects in the app drawer.
// Each name maps to the matching PascalCase export in @phosphor-icons/react.
export const PROJECT_ICONS = [
  'receipt',
  'buildings',
  'cooking-pot',
  'tent',
  'coffee',
  'users-three',
  'microphone',
  'cake',
  'armchair',
  'flower',
  'squares-four',
] as const

export type ProjectIcon = (typeof PROJECT_ICONS)[number]
