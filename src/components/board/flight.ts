// A screen in the air, between the nail it hung on and the nail on the next
// page. Left alone, the browser slides one tilted box into another, and as
// both hang at nearly the same tilt the screen never comes off the wall. Here
// it comes off its nail, is straight while it is carried, comes to its new
// nail from above, drops onto it and swings to rest.
//
// All of it is one `transform`, which the compositor plays however busy the
// new page is. globals.css says how long it takes. Where the browser cannot
// do this, its plain slide is what you see.

// Shares of the flight: by when it is straight, when it is above its nail.
const STRAIGHT = 0.25
const ABOVE = 0.625
// Keyframes, so many that one falls on each of these moments.
const STEPS = 24

export type Pose = {
  // The nail: the middle of the top edge.
  x: number
  y: number
  w: number
  h: number
  // In degrees.
  tilt: number
}

const between = (a: number, b: number, share: number) => a + (b - a) * share
const part = (t: number, from: number, to: number) =>
  Math.min(1, Math.max(0, (t - from) / (to - from)))

// Where the screen is at `t`, from 0 to 1. `sx` and `sy` are its size next to
// the size it lands with.
export function poseAt(from: Pose, to: Pose, t: number) {
  const gone = 1 - (1 - part(t, 0, ABOVE) ** 2) ** 4
  const drop = part(t, ABOVE, 0.71) ** 2
  const s = part(t, ABOVE, 1)
  const swing = 1 - (1 - s) * Math.exp(-1.2 * s) * Math.cos(2.5 * Math.PI * s)
  const size = between(from.w / to.w, 1, gone)

  // Another picture of the same thing: a phone's on the board, a window's on
  // the page. It turns over as it comes off, so one side is seen at a time,
  // and at its edge, thin but never nothing, both are equally tall.
  const other = differ(from, to)
  const turn = part(t, 0, STRAIGHT)
  const side = turn < 0.5 ? 'old' : 'new'
  const taller = (from.h / from.w) * (to.w / to.h)
  const wide = other ? Math.max(0.03, Math.abs(Math.cos(turn * Math.PI))) : 1
  const tall = !other
    ? 1
    : side === 'old'
      ? taller ** -turn
      : taller ** (1 - turn)

  return {
    x: between(from.x, to.x, gone),
    y: between(from.y, to.y, gone) - 0.05 * to.h * gone * (1 - drop),
    tilt: from.tilt * (1 - turn) ** 2 + to.tilt * (t > ABOVE ? swing : 0),
    sx: size * wide,
    sy: size * tall,
  }
}

const differ = (a: Pose, b: Pose) =>
  Math.abs((a.h * b.w) / (a.w * b.h) - 1) > 0.05

// What the browser says of a snapshot: a box and a matrix around its centre.
function poseOf(
  at: ComputedKeyframe,
  size: ComputedKeyframe | CSSStyleDeclaration = at,
) {
  const m = new DOMMatrix(String(at.transform))
  const w = parseFloat(String(size.width))
  const h = parseFloat(String(size.height))
  return {
    x: m.e + w / 2 - (m.c * h) / 2,
    y: m.f + h / 2 - (m.d * h) / 2,
    w,
    h,
    tilt: (Math.atan2(m.b, m.a) * 180) / Math.PI,
  }
}

// `name` is the view transition name both screens carry. React calls what
// this returns when the flight is over.
export function fly({ name }: { name: string }) {
  const root = document.documentElement
  const pseudo = (kind: string) => `::view-transition-${kind}(${name})`
  const path = root
    .getAnimations({ subtree: true })
    .map((a) => a.effect)
    .find(
      (e): e is KeyframeEffect =>
        e instanceof KeyframeEffect && e.pseudoElement === pseudo('group'),
    )
  if (!path) return
  const duration = Number(path.getTiming().duration)
  const frames = path.getKeyframes()
  const [first, last] = [frames[0], frames.at(-1)]
  // Reduced motion, or a browser that keeps its keyframes to itself.
  if (!duration || !first?.transform || !last?.transform) return

  // React leaves the size out when it is the same at both ends. Only then
  // ask for it: the question costs a phone a few milliseconds.
  const same = first.width ? undefined : getComputedStyle(root, pseudo('group'))
  const from = poseOf(first, same)
  const to = poseOf(last, same)
  path.setKeyframes(
    Array.from({ length: STEPS + 1 }, (_, i) => {
      const { x, y, tilt, sx, sy } = poseAt(from, to, i / STEPS)
      const [left, top, half] = [x - to.w / 2, y - to.h / 2, to.h / 2]
      return {
        transform: `translate(${left}px, ${top}px) rotate(${tilt}deg) scale(${sx}, ${sy}) translateY(${half}px)`,
      }
    }),
  )

  if (!differ(from, to)) return
  const cut = (kind: string, before: number, after: number) => {
    const offset = STRAIGHT / 2
    return root.animate(
      [
        { opacity: before },
        { opacity: before, offset },
        { opacity: after, offset },
        { opacity: after },
      ],
      { duration, fill: 'both', pseudoElement: pseudo(kind) },
    )
  }
  const cuts = [cut('old', 1, 0), cut('new', 0, 1)]
  // Left alone they would wait on the page for the next flight of this name.
  return () => cuts.forEach((a) => a.cancel())
}
