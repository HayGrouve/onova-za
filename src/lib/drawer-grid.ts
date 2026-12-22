// Finding your way in the app drawer's grid, four across like a phone
// (.grid in app-drawer.module.css). Rows and columns are counted, never
// measured, so an icon that is still arriving is already in its place.
export const COLUMNS = 4

export type Cell = { row: number; col: number }

// Where everything stands: groups one under another, each from a new row.
// `null` is a place left empty, which nothing can move to.
export function layCells<T>(groups: readonly (readonly (T | null)[])[]) {
  const cells: (Cell & { value: T })[] = []
  let top = 0
  for (const group of groups) {
    group.forEach((value, n) => {
      if (value === null) return
      cells.push({
        row: top + Math.floor(n / COLUMNS),
        col: n % COLUMNS,
        value,
      })
    })
    top += Math.ceil(group.length / COLUMNS)
  }
  return cells
}

// Which cell a key leads to, as its index; the same one when there is
// nowhere to go, undefined when the key is not one of these. Left and right
// follow the reading order, up and down the nearest column of the next row.
export function step(cells: readonly Cell[], from: number, key: string) {
  const here = cells[from]
  if (!here) return undefined
  switch (key) {
    case 'ArrowLeft':
      return Math.max(0, from - 1)
    case 'ArrowRight':
      return Math.min(cells.length - 1, from + 1)
    case 'Home':
      return 0
    case 'End':
      return cells.length - 1
    case 'ArrowUp':
    case 'ArrowDown': {
      const sign = key === 'ArrowDown' ? 1 : -1
      let best = from
      let bestRows = Infinity
      let bestCols = Infinity
      cells.forEach((cell, i) => {
        const rows = (cell.row - here.row) * sign
        const cols = Math.abs(cell.col - here.col)
        if (rows <= 0) return
        if (rows < bestRows || (rows === bestRows && cols < bestCols)) {
          best = i
          bestRows = rows
          bestCols = cols
        }
      })
      return best
    }
    default:
      return undefined
  }
}

// The same keys for a lifted project: where in a list of `count` it goes.
export function stepSlot(slot: number, count: number, key: string) {
  const to = {
    ArrowLeft: slot - 1,
    ArrowRight: slot + 1,
    ArrowUp: slot - COLUMNS,
    ArrowDown: slot + COLUMNS,
    Home: 0,
    End: count - 1,
  }[key]
  return to === undefined ? undefined : Math.min(count - 1, Math.max(0, to))
}

// The place under a point, measured from the top left corner of a grid of
// `rows` even rows. Past the last one is the last one.
export function slotAt(
  point: { x: number; y: number },
  grid: { width: number; height: number; rows: number },
  count: number,
) {
  const at = (v: number, size: number, parts: number) =>
    Math.min(parts - 1, Math.max(0, Math.floor((v / size) * parts)))
  const slot =
    at(point.y, grid.height, grid.rows) * COLUMNS +
    at(point.x, grid.width, COLUMNS)
  return Math.min(count - 1, slot)
}

// The list with one of its entries in another place, the rest in order.
export function moved<T>(list: readonly T[], from: number, to: number): T[] {
  const rest = list.filter((_, i) => i !== from)
  return [...rest.slice(0, to), list[from], ...rest.slice(to)]
}
