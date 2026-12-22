// How wide each letter of the display face is, in ems, at 50%, 100% and 200%
// width (weight 800). Read from the font file; between those three the axis
// is a straight line.
const ADVANCE: Record<string, readonly [number, number, number]> = {
  ' ': [0.269, 0.315, 0.465],
  а: [0.559, 0.761, 1.125],
  б: [0.556, 0.756, 1.152],
  в: [0.563, 0.772, 1.179],
  г: [0.549, 0.75, 1.133],
  д: [0.561, 0.774, 1.188],
  е: [0.558, 0.755, 1.139],
  ж: [0.893, 1.222, 1.755],
  з: [0.544, 0.74, 1.134],
  и: [0.561, 0.729, 1.119],
  й: [0.561, 0.729, 1.119],
  к: [0.607, 0.836, 1.284],
  л: [0.543, 0.716, 1.002],
  м: [0.636, 0.834, 1.27],
  н: [0.565, 0.736, 1.127],
  о: [0.56, 0.761, 1.154],
  п: [0.567, 0.74, 1.131],
  р: [0.564, 0.779, 1.191],
  с: [0.548, 0.741, 1.111],
  т: [0.832, 1.048, 1.552],
  у: [0.544, 0.691, 1.005],
  ф: [0.835, 1.094, 1.592],
  х: [0.577, 0.729, 1.05],
  ц: [0.584, 0.763, 1.186],
  ч: [0.554, 0.724, 1.107],
  ш: [0.824, 1.038, 1.544],
  щ: [0.847, 1.073, 1.611],
  ъ: [0.622, 0.845, 1.353],
  ь: [0.564, 0.78, 1.192],
  ю: [0.83, 1.087, 1.645],
  я: [0.56, 0.741, 1.142],
  А: [0.636, 0.953, 1.512],
  Б: [0.612, 0.887, 1.559],
  В: [0.617, 0.892, 1.569],
  Г: [0.454, 0.736, 1.093],
  Д: [0.647, 0.965, 1.534],
  Е: [0.513, 0.874, 1.365],
  Ж: [0.949, 1.319, 2.103],
  З: [0.57, 0.837, 1.496],
  И: [0.639, 0.998, 1.557],
  Й: [0.639, 0.998, 1.557],
  К: [0.667, 0.962, 1.571],
  Л: [0.636, 0.953, 1.512],
  М: [0.751, 1.066, 1.685],
  Н: [0.628, 1.002, 1.563],
  О: [0.614, 0.992, 1.569],
  П: [0.625, 0.992, 1.548],
  Р: [0.605, 0.872, 1.536],
  С: [0.586, 0.907, 1.426],
  Т: [0.533, 0.783, 1.334],
  У: [0.612, 0.885, 1.387],
  Ф: [0.898, 1.262, 2.006],
  Х: [0.593, 0.915, 1.352],
  Ц: [0.663, 1.012, 1.504],
  Ч: [0.61, 0.95, 1.47],
  Ш: [0.912, 1.286, 2.033],
  Щ: [0.954, 1.325, 2.05],
  Ъ: [0.722, 1.018, 1.733],
  Ь: [0.609, 0.88, 1.563],
  Ю: [0.886, 1.363, 2.142],
  Я: [0.682, 0.951, 1.643],
}

const FALLBACK = [0.59, 0.8, 1.2] as const

const advance = (text: string, at: 0 | 1 | 2) =>
  [...text].reduce((sum, c) => sum + (ADVANCE[c] ?? FALLBACK)[at], 0)

// How many ems wide a text is where the axis cannot be set (lib/og.tsx).
export const naturalWidth = (text: string) => advance(text, 1)

// The display face has a width axis, so a word can be set to fill a blank:
// this gives the `font-stretch` (in %) at which `text` is `ems` wide, inside
// the axis's 50 to 200. Solved here, on the server, so nothing is measured
// in the browser and nothing moves.
export function stretch(text: string, ems: number) {
  const narrow = advance(text, 0)
  const normal = advance(text, 1)
  const wide = advance(text, 2)
  const width =
    ems <= normal
      ? 50 + (50 * (ems - narrow)) / (normal - narrow)
      : 100 + (100 * (ems - normal)) / (wide - normal)
  return Math.round(Math.min(200, Math.max(50, width)) * 10) / 10
}
