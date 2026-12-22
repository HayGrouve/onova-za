import { SILHOUETTES, type SilhouetteName } from '@/lib/silhouettes'

// A project's Контур as the glyph on its icon tile, 24px wide at the
// smallest. The shape is the one on the board; what differs is how it is
// framed and, for two of them, how much is cut out of it.

// The square of the shape that fills the tile: its middle and its side, in
// the shape's own units. Set by eye from the ink: the middle leans to where
// the mass is (a tent is heavy at the bottom, a cup has its handle on one
// side), and the side makes a thin shape as strong as a solid one.
const FRAMES: Record<SilhouetteName, { x: number; y: number; size: number }> = {
  receipt: { x: 100, y: 124, size: 352 },
  pot: { x: 140, y: 115, size: 397 },
  cup: { x: 124, y: 124, size: 366 },
  book: { x: 112, y: 126, size: 361 },
  house: { x: 132, y: 122, size: 384 },
  tent: { x: 150, y: 118, size: 397 },
  microphone: { x: 105, y: 127, size: 358 },
  cakepops: { x: 160, y: 123, size: 472 },
  armchair: { x: 130, y: 118, size: 403 },
  blocks: { x: 130, y: 132, size: 380 },
  box: { x: 129, y: 116, size: 357 },
}

// The two with the finest cuts get fewer and wider ones here: a slip with
// three rows and a total, and pops with a broad band of glaze. `solids` is
// how many of the drawing's subpaths are the shape itself.
const CUTS: Partial<Record<SilhouetteName, { solids: number; d: string }>> = {
  receipt: {
    solids: 1,
    d: 'M34 46V54A4 4 0 0 0 38 58H106A4 4 0 0 0 110 54V46A4 4 0 0 0 106 42H38A4 4 0 0 0 34 46ZM132 46V54A4 4 0 0 0 136 58H162A4 4 0 0 0 166 54V46A4 4 0 0 0 162 42H136A4 4 0 0 0 132 46ZM34 80V88A4 4 0 0 0 38 92H84A4 4 0 0 0 88 88V80A4 4 0 0 0 84 76H38A4 4 0 0 0 34 80ZM132 80V88A4 4 0 0 0 136 92H162A4 4 0 0 0 166 88V80A4 4 0 0 0 162 76H136A4 4 0 0 0 132 80ZM34 114V122A4 4 0 0 0 38 126H96A4 4 0 0 0 100 122V114A4 4 0 0 0 96 110H38A4 4 0 0 0 34 114ZM132 114V122A4 4 0 0 0 136 126H162A4 4 0 0 0 166 122V114A4 4 0 0 0 162 110H136A4 4 0 0 0 132 114ZM34 160V192A4 4 0 0 0 38 196H70A4 4 0 0 0 74 192V160A4 4 0 0 0 70 156H38A4 4 0 0 0 34 160ZM96 160V192A4 4 0 0 0 100 196H162A4 4 0 0 0 166 192V160A4 4 0 0 0 162 156H100A4 4 0 0 0 96 160Z',
  },
  cakepops: {
    solids: 7,
    d: 'M14.1 79.5L17.3 80.2L20.6 82.2L23.9 85.3L27.1 88.9L30.4 92.6L33.7 95.9L36.9 98.2L40.2 99.4L43.5 99.2L46.7 97.6L50 94.9L53.3 91.5L56.5 87.7L59.8 84.3L63.1 81.5L66.3 79.9L69.6 79.6L72.9 80.6L76.1 83L79.4 86.2L82.7 89.9L85.9 93.5L89.2 96.6L92.5 98.7L95.9 84.5L92.7 83.8L89.4 81.8L86.1 78.7L82.9 75.1L79.6 71.4L76.3 68.1L73.1 65.8L69.8 64.6L66.5 64.8L63.3 66.4L60 69.1L56.7 72.5L53.5 76.3L50.2 79.7L46.9 82.5L43.7 84.1L40.4 84.4L37.1 83.4L33.9 81L30.6 77.8L27.3 74.1L24.1 70.5L20.8 67.4L17.5 65.3ZM126 40A10 10 0 1 0 146 40A10 10 0 1 0 126 40ZM162 30A10 10 0 1 0 182 30A10 10 0 1 0 162 30ZM180 62A10 10 0 1 0 200 62A10 10 0 1 0 180 62ZM144 72A10 10 0 1 0 164 72A10 10 0 1 0 144 72ZM224.1 79.5L227.3 80.2L230.6 82.2L233.9 85.3L237.1 88.9L240.4 92.6L243.7 95.9L246.9 98.2L250.2 99.4L253.5 99.2L256.7 97.6L260 94.9L263.3 91.5L266.5 87.7L269.8 84.3L273.1 81.5L276.3 79.9L279.6 79.6L282.9 80.6L286.1 83L289.4 86.2L292.7 89.9L295.9 93.5L299.2 96.6L302.5 98.7L305.9 84.5L302.7 83.8L299.4 81.8L296.1 78.7L292.9 75.1L289.6 71.4L286.3 68.1L283.1 65.8L279.8 64.6L276.5 64.8L273.3 66.4L270 69.1L266.7 72.5L263.5 76.3L260.2 79.7L256.9 82.5L253.7 84.1L250.4 84.4L247.1 83.4L243.9 81L240.6 77.8L237.3 74.1L234.1 70.5L230.8 67.4L227.5 65.3Z',
  },
}

export function glyph(name: SilhouetteName) {
  const { x, y, size } = FRAMES[name]
  const { d } = SILHOUETTES[name]
  const cuts = CUTS[name]
  return {
    viewBox: `${x - size / 2} ${y - size / 2} ${size} ${size}`,
    d: cuts ? `${d.split('Z').slice(0, cuts.solids).join('Z')}Z${cuts.d}` : d,
  }
}
