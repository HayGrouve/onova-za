import type { Route } from 'next'

import { OWNERS, STATUSES, TYPES } from '@/content/taxonomy'

import type { DrawerMemory } from './drawer-memory'
import { isRecentNews } from './news'
import { paths } from './paths'
import type { Project } from './project-schema'
import type { SilhouetteName } from './silhouettes'

// Query parameter that opens the app drawer on load (also used as the PWA
// manifest start_url so installing the hub launches straight into the drawer).
export const DRAWER_QUERY_PARAM = 'drawer'

export type DrawerGroupId = 'own' | 'client'

type DrawerItemBase = {
  slug: string
  za: string
  // Only for finding it by typing; the drawer shows the за-фраза.
  name: string
  search: string[]
  hue: number
  silhouette: SilhouetteName
  status: Project['status']
  type: Project['type']
  actionLabel: string
  hint?: string
  // Its newest news, whatever the age: pages are built once and read for
  // weeks, so the browser decides what is still new (freshNews).
  news?: { date: string; text: string }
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
  const news = p.news?.[0]
  const base = {
    slug: p.slug,
    za: p.za,
    name: p.name,
    search: [p.en.za, ...(p.search ?? [])],
    hue: p.hue,
    silhouette: p.silhouette,
    status: p.status,
    type: p.type,
    ...(news ? { news } : {}),
  }
  if (live) {
    return {
      ...base,
      href: live,
      external: true,
      actionLabel: `Отвори онова за ${p.za}`,
    }
  }
  const hint = nonLiveHint(p)
  return {
    ...base,
    href: paths.project(p.slug),
    external: false,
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

export type DrawerSection = {
  id: DrawerGroupId | 'pins' | 'recent'
  title: string
  items: DrawerItem[]
}

const find = (items: readonly DrawerItem[], slugs: readonly string[]) =>
  slugs.flatMap((slug) => items.find((item) => item.slug === slug) ?? [])

// The drawer as you left it: what you pinned, in your order, then the last
// few you opened, then the rest in registry order. A pinned project stands
// only among the pins; the row of the last opened is a second way to reach
// what the grid already has, so it goes when the pins hold all of it. Slugs
// of projects that are gone are passed over.
export function drawerSections(
  groups: readonly DrawerGroup[],
  { pins, recent }: Pick<DrawerMemory, 'pins' | 'recent'>,
): DrawerSection[] {
  const all = groups.flatMap((group) => group.items)
  const pinned = find(all, pins)
  const opened = find(all, recent)
  const sections: DrawerSection[] = [
    { id: 'pins', title: 'Закачени', items: pinned },
    {
      id: 'recent',
      title: 'Последно отваряни',
      items: opened.every((item) => pinned.includes(item)) ? [] : opened,
    },
    ...groups.map((group) => ({
      ...group,
      items: group.items.filter((item) => !pinned.includes(item)),
    })),
  ]
  return sections.filter((section) => section.items.length > 0)
}

// The projects with news you have not been shown yet. Someone who opens the
// drawer for the first time has nothing to compare with, so nothing is new.
export function freshNews(
  items: readonly DrawerItem[],
  visit: DrawerMemory['visit'],
  now: Date,
): string[] {
  if (!visit) return []
  return items
    .filter(
      ({ slug, news }) =>
        news !== undefined &&
        isRecentNews(news.date, now) &&
        news.date > (visit.news[slug] ?? ''),
    )
    .map((item) => item.slug)
}

// Where opening a project leads: to where it lives, or to its page here.
export const launchTarget = (project: Project): string =>
  toDrawerItem(project).href

// How big the picture of a shortcut is (app/otvori/[slug]/icon).
export const SHORTCUT_ICON_PX = 192

// The shortcuts on the icon of the installed hub: hold it on Android, right
// click it on a computer. Android shows three. The first own projects that
// are out and have an Акаунт, because those are the ones people come back to.
export function shortcutProjects(projects: readonly Project[]): Project[] {
  return projects
    .filter(
      (p) =>
        p.owner === 'own' && p.status === 'live' && p.links.live && p.akaunt,
    )
    .slice(0, 3)
}
