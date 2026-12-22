import { measure } from './hanging'
import type { Project } from './project-schema'

// How the home page hangs its projects: rows that fill the board on a wide
// screen, whatever the number of projects, each with something big and
// something smaller in it. Read from the data, never picked by hand.

// What hangs decides how much room it needs: a desktop screenshot is wide, a
// phone's is tall, and an outline with nothing on it is bare.
export type Kind = 'wide' | 'tall' | 'bare'

export const kindOf = (p: Pick<Project, 'cover'>): Kind =>
  !p.cover ? 'bare' : p.cover.frame === 'phone' ? 'tall' : 'wide'

const WEIGHT: Record<Kind, number> = { wide: 6, tall: 5, bare: 2.5 }
// Two screens fill a row, with room for one bare outline between them.
const FULL = 14

// Where a project stands while the board has room for two columns only, on a
// tablet and a small laptop (home.module.css). The page's grid has COLUMNS
// thin columns; `from` and `span` count them.
export type Fold = {
  // Its first row in the grid and how many it takes: what stands beside two
  // things on top of each other is as tall as the two.
  row: number
  rows: number
  // Which side of the board: with nothing beside it, `alone`.
  at: 'left' | 'right' | 'alone'
  // With the words under every screen, and with a phone's words beside it,
  // when there is room for that.
  narrow: { from: number; span: number }
  roomy: { from: number; span: number }
}

export type Placed = {
  project: Project
  kind: Kind
  // Its share of the row's width, 0 to 1.
  share: number
  // Where its words stand on a wide screen. Beside a tall screen, unless
  // three things share the row and there is no room for that. One that hangs
  // at the left edge of its shape has the shape between it and the words, so
  // they come in under the shape.
  layout: 'side' | 'tuck' | 'under'
  // Nothing beside it on a wide screen.
  alone: boolean
  fold: Fold
}

// How wide a project wants to be, in px on a 1440 screen: as wide as makes
// a phone's screen and a desktop's big enough to understand, plus the words
// when they stand beside it.
const SCREEN: Record<Kind, number> = { wide: 452, tall: 203, bare: 0 }
const WORDS = 244
const AIR = 220
const BARE = 200

function natural(p: Project, layout: Placed['layout']) {
  const { spot, w } = measure(p)
  if (!spot) return BARE
  const hang = (SCREEN[kindOf(p)] * w) / spot.w
  if (layout === 'tuck') return hang + AIR
  return layout === 'side' ? hang + WORDS : hang
}

const weigh = (row: readonly Project[]) =>
  row.reduce((sum, p) => sum + WEIGHT[kindOf(p)], 0)

// Projects keep their order within each kind. Every row starts with one wide
// and one tall screen while there are both, and which of them comes first
// turns from row to row; what is left goes to the lightest row.
export function boardRows(projects: readonly Project[]): Placed[][] {
  const wide = wideRows(projects)
  const folds = fold(wide.flat())
  return wide.map((row) =>
    row.map((p) => ({ ...p, fold: folds.get(p.project) as Fold })),
  )
}

type Unfolded = Omit<Placed, 'fold'>

function wideRows(projects: readonly Project[]): Unfolded[][] {
  if (projects.length === 0) return []
  const of = (kind: Kind) => projects.filter((p) => kindOf(p) === kind)
  const wide = of('wide')
  const tall = of('tall')
  const count = Math.max(1, Math.ceil(weigh(projects) / FULL))
  const rows: Project[][] = Array.from({ length: count }, (_, i) => {
    const pair =
      i % 2 ? [wide.shift(), tall.shift()] : [tall.shift(), wide.shift()]
    return pair.filter((p) => p !== undefined)
  })
  for (const p of [...wide, ...tall, ...of('bare')]) {
    const lightest = rows.reduce((a, b) => (weigh(b) <= weigh(a) ? b : a))
    // Between the two that are there, so a bare outline parts two screens.
    lightest.splice(1, 0, p)
  }
  return rows
    .filter((row) => row.length > 0)
    .map((row) => {
      const placed = row.map((project) => {
        const kind = kindOf(project)
        const layout: Placed['layout'] =
          kind !== 'tall' || row.length > 2
            ? 'under'
            : (measure(project).spot?.x ?? 0) > 0
              ? 'side'
              : 'tuck'
        return { project, kind, layout, width: natural(project, layout) }
      })
      const full = placed.reduce((sum, p) => sum + p.width, 0)
      return placed.map(({ width, ...p }) => ({
        ...p,
        share: width / full,
        alone: row.length === 1,
      }))
    })
}

// ------------------------------------------------------------ two columns

export const COLUMNS = 60

// How tall a column gets when it is as wide as a share of the board: that
// share times `grow`, plus `rest`. All of it in widths of the board.
type Height = { grow: number; rest: number }

// The words under a screen, a phone's words beside it (how wide), and a bare
// outline with its words beside it.
const WORDS_IN = {
  narrow: { under: 0.23, beside: 0, bare: 0.27 },
  roomy: { under: 0.13, beside: 0.18, bare: 0.19 },
}

function heightOf(p: Unfolded, room: keyof typeof WORDS_IN): Height {
  const { under, beside, bare } = WORDS_IN[room]
  if (p.kind === 'bare') return { grow: 0, rest: bare }
  const { w, h } = measure(p.project)
  const grow = h / w
  if (room === 'narrow' || p.layout === 'under') return { grow, rest: under }
  // Tucked in, only their end shows under the shape.
  if (p.layout === 'tuck') return { grow, rest: under / 2 }
  return { grow, rest: -grow * beside }
}

const heightOfAll = (
  column: readonly Unfolded[],
  room: keyof typeof WORDS_IN,
) =>
  column
    .map((p) => heightOf(p, room))
    .reduce((a, b) => ({ grow: a.grow + b.grow, rest: a.rest + b.rest }))

// How wide the left column is, so that both end on one line. Never so narrow
// that a noun and its buttons do not fit.
function balance(
  left: readonly Unfolded[],
  right: readonly Unfolded[],
  room: keyof typeof WORDS_IN,
) {
  const a = heightOfAll(left, room)
  const b = heightOfAll(right, room)
  const grow = a.grow + b.grow
  const share = grow ? (b.grow + b.rest - a.rest) / grow : 0.5
  return Math.round(COLUMNS * Math.min(0.62, Math.max(0.38, share)))
}

const isScreen = (p: Unfolded) => p.kind !== 'bare'

// Two screens to a group, in the order they already have, so the page reads
// the same at every width. One too many hangs alone, there where the most
// groups keep a big one beside a small one. A bare outline goes with the
// screen after it.
function groupsOf(list: readonly Unfolded[]): Unfolded[][] {
  const screens = list.filter(isScreen)
  const split = (alone: number) => {
    const groups: Unfolded[][] = []
    for (let i = 0; i < screens.length;) {
      const size = i === alone ? 1 : 2
      groups.push(screens.slice(i, i + size))
      i += size
    }
    return groups
  }
  const mixed = (groups: Unfolded[][]) =>
    groups.filter(([a, b]) => b && a.kind !== b.kind).length
  const groups =
    screens.length % 2
      ? screens
          .flatMap((_, i) => (i % 2 ? [] : [split(i)]))
          .reduce((a, b) => (mixed(b) > mixed(a) ? b : a))
      : split(-1)
  if (groups.length === 0) {
    // Nothing but outlines.
    return list.flatMap((_, i) => (i % 2 ? [] : [list.slice(i, i + 2)]))
  }
  const place = (p: Unfolded) => list.indexOf(p)
  let from = 0
  return groups.map((group, i) => {
    const last = i === groups.length - 1
    const to = last ? list.length : place(group[group.length - 1]) + 1
    const whole = list.slice(from, to)
    from = to
    return whole
  })
}

// Where a group parts into two columns: a screen in each if there are two,
// and the two as even as they get.
function columnsOf(group: readonly Unfolded[]): Unfolded[][] {
  const uneven = ([left, right]: Unfolded[][]) => {
    const a = heightOfAll(left, 'narrow')
    const b = heightOfAll(right, 'narrow')
    return Math.abs(a.grow / 2 + a.rest - b.grow / 2 - b.rest)
  }
  const both = group.filter(isScreen).length === 2
  const ways = group
    .slice(1)
    .map((_, i) => [group.slice(0, i + 1), group.slice(i + 1)])
    .filter((way) => !both || way.every((column) => column.some(isScreen)))
  if (ways.length === 0) return [[...group]]
  return ways.reduce((a, b) => (uneven(b) < uneven(a) ? b : a))
}

function fold(list: readonly Unfolded[]): Map<Project, Fold> {
  const folds = new Map<Project, Fold>()
  let row = 1
  for (const group of groupsOf(list)) {
    const columns = columnsOf(group)
    const rows = Math.max(...columns.map((column) => column.length))
    const [left, right] = columns
    const edge = {
      narrow: right ? balance(left, right, 'narrow') : COLUMNS,
      roomy: right ? balance(left, right, 'roomy') : COLUMNS,
    }
    columns.forEach((column, c) => {
      const at = !right ? 'alone' : c ? 'right' : 'left'
      const place = (to: number) =>
        c ? { from: to + 1, span: COLUMNS - to } : { from: 1, span: to }
      column.forEach((p, i) => {
        folds.set(p.project, {
          row: row + i,
          rows: i === column.length - 1 ? rows - i : 1,
          at,
          narrow: place(edge.narrow),
          roomy: place(edge.roomy),
        })
      })
    })
    row += rows
  }
  return folds
}

export type HungProject = Project & { cover: NonNullable<Project['cover']> }

// What the hero can hang: things with a screenshot, few enough to take in at
// a glance. Mostly own work, the ones with an Акаунт first, and always the
// first of the client work, because the page is about both. A noun of two
// words is set smaller there, so own work brings only nouns of one.
export function heroProjects(
  projects: readonly Project[],
  limit = 6,
): HungProject[] {
  const shown = projects.filter(
    (p): p is HungProject => Boolean(p.cover) && p.status !== 'archived',
  )
  const client = shown.filter((p) => p.owner === 'client').slice(0, 1)
  const own = shown.filter((p) => p.owner === 'own' && !p.za.includes(' '))
  return [...own.filter((p) => p.akaunt), ...own.filter((p) => !p.akaunt)]
    .slice(0, limit - client.length)
    .concat(client)
}
