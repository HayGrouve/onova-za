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
      return placed.map(({ width, ...p }) => ({ ...p, share: width / full }))
    })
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
