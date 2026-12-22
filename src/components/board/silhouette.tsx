import { SILHOUETTES, type SilhouetteName } from '@/lib/silhouettes'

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
  const { w, h, d } = SILHOUETTES[name]
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d={d} />
    </svg>
  )
}
