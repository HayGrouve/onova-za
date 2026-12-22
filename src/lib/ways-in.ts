import { domain } from './domain'
import type { Project } from './project-schema'

// The ways into the thing itself, the best one first: open it where it
// lives, or download it. The one place that decides between the two, so a
// button, a row and a sticky bar never disagree. Empty when there is nothing
// to open yet.
export type WayIn = {
  kind: 'open' | 'download'
  href: string
  // In Bulgarian. A page in another language names it from `kind`.
  label: 'Отвори' | 'Свали'
  // Where it leads, for a screen reader: "на smetkata.onovaza.com".
  where: string
}

export function waysIn({ links }: Pick<Project, 'links'>): WayIn[] {
  const ways: WayIn[] = []
  if (links.live) {
    ways.push({
      kind: 'open',
      href: links.live,
      label: 'Отвори',
      where: `на ${domain(links.live)}`,
    })
  }
  if (links.download) {
    ways.push({
      kind: 'download',
      href: links.download,
      label: 'Свали',
      where: `от ${domain(links.download)}`,
    })
  }
  return ways
}
