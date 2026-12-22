import { SILHOUETTES, type SilhouetteName } from '@/lib/silhouettes'

const id = (name: SilhouetteName) => `kontur-${name}`

// Every Контур, once per page (the root layout has it). What paints one only
// points at it, so a shape that stands in five places is written down once.
export function ContourSheet() {
  return (
    <svg width="0" height="0" aria-hidden="true" className="absolute">
      <defs>
        {Object.entries(SILHOUETTES).map(([name, { d }]) => (
          <path key={name} id={id(name as SilhouetteName)} d={d} />
        ))}
      </defs>
    </svg>
  )
}

// A Контур on its own, painted in currentColor. Decoration: whatever it
// stands for is always written beside it, or is the name of the control
// that holds it.
export function Silhouette({
  name,
  className,
}: {
  name: SilhouetteName
  className?: string
}) {
  const { w, h } = SILHOUETTES[name]
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      className={className}
      data-shape=""
    >
      <use href={`#${id(name)}`} />
    </svg>
  )
}
