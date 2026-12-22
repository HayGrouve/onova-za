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

// Where the screen is at `t`, from 0 to 1. `size` is next to the size it
// lands with: the same picture hangs at both ends, so one number is enough.
export function poseAt(from: Pose, to: Pose, t: number) {
  const gone = 1 - (1 - part(t, 0, ABOVE) ** 2) ** 4
  const drop = part(t, ABOVE, 0.71) ** 2
  const s = part(t, ABOVE, 1)
  const swing = 1 - (1 - s) * Math.exp(-1.2 * s) * Math.cos(2.5 * Math.PI * s)
  const size = between(from.w / to.w, 1, gone)
  // Straight by the time it is carried.
  const off = 1 - part(t, 0, STRAIGHT)

  return {
    x: between(from.x, to.x, gone),
    y: between(from.y, to.y, gone) - 0.05 * to.h * gone * (1 - drop),
    tilt: from.tilt * off ** 2 + to.tilt * (t > ABOVE ? swing : 0),
    size,
  }
}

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

// `name` is the view transition name both screens carry.
export function fly({ name }: { name: string }) {
  const root = document.documentElement
  const pseudo = (kind: string) => `::view-transition-${kind}(${name})`
  const slide = root
    .getAnimations({ subtree: true })
    .find(
      ({ effect: e }) =>
        e instanceof KeyframeEffect && e.pseudoElement === pseudo('group'),
    )
  if (!slide) return
  const path = slide.effect as KeyframeEffect
  const { delay, duration } = path.getComputedTiming()
  const ends = path.getKeyframes()
  const [first, last] = [ends[0], ends.at(-1)]
  // Reduced motion, or a browser that keeps its keyframes to itself.
  if (!duration || !first?.transform || !last?.transform) return

  // React leaves the size out when it is the same at both ends. Only then
  // ask for it: the question costs a phone a few milliseconds.
  const same = first.width ? undefined : getComputedStyle(root, pseudo('group'))
  const from = poseOf(first, same)
  const to = poseOf(last, same)
  const frames = Array.from({ length: STEPS + 1 }, (_, i) => {
    const { x, y, tilt, size } = poseAt(from, to, i / STEPS)
    const [left, top, half] = [x - to.w / 2, y - to.h / 2, to.h / 2]
    return {
      transform: `translate(${left}px, ${top}px) rotate(${tilt}deg) scale(${size}) translateY(${half}px)`,
    }
  })
  // One in place of the browser's own, whose keyframes could be changed: but
  // while the new page settles Chromium goes back to those it had, and the
  // screen shrinks and jumps.
  const flight = root.animate(frames, {
    pseudoElement: pseudo('group'),
    duration,
    delay,
    fill: 'both',
  })
  slide.cancel()
  // It would hold on to the name, and to the next flight that carries it.
  const drop = () => requestAnimationFrame(() => flight.cancel())
  flight.finished.then(drop, () => {})
  giveWay()
}

// Whoever scrolls or presses does not wait for the show: the screen is set
// down at once. The header and the app drawer's tab are pictures while it
// flies, and a press on one falls through to what is under it, so the press
// is made again when they are back.
let landing: AbortController | undefined
function giveWay() {
  landing?.abort()
  landing = new AbortController()
  const { signal } = landing
  const flights = () =>
    document
      .getAnimations()
      .filter(
        ({ effect: e }) =>
          e instanceof KeyframeEffect &&
          e.pseudoElement?.startsWith('::view-transition'),
      )
  const over = Promise.allSettled(flights().map((a) => a.finished))
  const land = () => flights().forEach((a) => a.finish())
  const once = { capture: true, passive: true, once: true, signal }

  addEventListener('wheel', land, once)
  addEventListener('touchmove', land, once)
  addEventListener(
    'pointerdown',
    () => {
      land()
      addEventListener('click', again, { capture: true, once: true })
      // It was not a press after all: a drag, or a finger that scrolls.
      const forget = () => removeEventListener('click', again, true)
      addEventListener('pointercancel', forget, { once: true })
      addEventListener('pointerdown', forget, { once: true, capture: true })
    },
    once,
  )
  void over.then(() => landing?.signal === signal && landing.abort())
}

function again(e: MouseEvent) {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  e.preventDefault()
  e.stopImmediatePropagation()
  pressOnceBack(e.clientX, e.clientY)
}

// A busy phone takes a few frames to put the pictures away.
const PICTURES = ':active-view-transition'
function pressOnceBack(x: number, y: number, patience = 60) {
  requestAnimationFrame(() => {
    const away =
      CSS.supports(`selector(${PICTURES})`) &&
      document.documentElement.matches(PICTURES)
    if (away && patience > 0) return pressOnceBack(x, y, patience - 1)
    const at = document.elementFromPoint(x, y)
    at?.closest<HTMLElement>('a, button')?.click()
  })
}
