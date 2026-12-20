import type { Route } from 'next'

import { OWNERS, STATUSES, TYPES } from '@/content/taxonomy'

import { paths } from './paths'
import type { ProjectIcon } from './project-icons'
import type { Project } from './project-schema'

// Query parameter that opens the app drawer on load (also used as the PWA
// manifest start_url so installing the hub launches straight into the drawer).
export const DRAWER_QUERY_PARAM = 'drawer'

export type DrawerGroupId = 'own' | 'client'

type DrawerItemBase = {
  slug: string
  za: string
  hue: number
  icon: ProjectIcon
  status: Project['status']
  type: Project['type']
  actionLabel: string
  hint?: string
}

export type DrawerItem =
  | (DrawerItemBase & { external: true; href: string })
  | (DrawerItemBase & { external: false; href: Route })

export type DrawerGroup = {
  id: DrawerGroupId
  title: string
  items: DrawerItem[]
}

const GROUPS: readonly { id: DrawerGroupId; title: string }[] = [
  { id: 'own', title: OWNERS.own.plural },
  { id: 'client', title: OWNERS.client.plural },
]

function nonLiveHint(p: Project): string | undefined {
  if (p.type === 'desktop') return TYPES.desktop.label
  if (p.status !== 'live') return STATUSES[p.status].label
  return undefined
}

function toDrawerItem(p: Project): DrawerItem {
  const live = p.links.live
  if (live) {
    return {
      slug: p.slug,
      za: p.za,
      hue: p.hue,
      icon: p.icon,
      href: live,
      external: true,
      status: p.status,
      type: p.type,
      actionLabel: `Отвори онова за ${p.za}`,
    }
  }
  const hint = nonLiveHint(p)
  return {
    slug: p.slug,
    za: p.za,
    hue: p.hue,
    icon: p.icon,
    href: paths.project(p.slug),
    external: false,
    status: p.status,
    type: p.type,
    ...(hint ? { hint } : {}),
    actionLabel: hint
      ? `Повече за онова за ${p.za} (${hint.toLocaleLowerCase('bg')})`
      : `Повече за онова за ${p.za}`,
  }
}

// Projects grouped for the app drawer: own work first, client work second,
// registry order inside each group, empty groups left out. Everything returned
// is plain JSON-serializable data safe to pass into Client Components.
export function drawerGroups(projects: readonly Project[]): DrawerGroup[] {
  return GROUPS.map((group) => ({
    ...group,
    items: projects.filter((p) => p.owner === group.id).map(toDrawerItem),
  })).filter((group) => group.items.length > 0)
}
