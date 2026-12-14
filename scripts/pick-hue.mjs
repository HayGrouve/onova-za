// A hue for a new project: the allowed hue (0 to 359, outside 270 to 320)
// farthest from every hue in use, measured round the 360 degree circle. On
// a tie the lowest hue wins, so the pick is the same every time.

/** @param {number} h */
export const allowed = (h) => h < 270 || h > 320

/** @param {number} a @param {number} b */
export function distance(a, b) {
  const d = Math.abs(a - b) % 360
  return Math.min(d, 360 - d)
}

/** @param {readonly number[]} taken @returns {number} */
export function pickHue(taken) {
  if (taken.length === 0) return 200
  let best = -1
  let bestDistance = -1
  for (let h = 0; h < 360; h++) {
    if (!allowed(h)) continue
    const nearest = Math.min(...taken.map((t) => distance(h, t)))
    if (nearest > bestDistance) {
      best = h
      bestDistance = nearest
    }
  }
  return best
}

// Every `hue: <n>` in the projects' index files.
/** @param {readonly string[]} sources @returns {number[]} */
export const huesIn = (sources) =>
  sources.flatMap((source) =>
    [...source.matchAll(/^\s*hue:\s*(\d+(?:\.\d+)?)\s*,/gm)].map((m) =>
      Number(m[1]),
    ),
  )
