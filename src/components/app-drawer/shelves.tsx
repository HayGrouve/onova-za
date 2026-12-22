import type { ComponentProps, CSSProperties, ReactNode, Ref } from 'react'

import { type DrawerItem, type DrawerSection } from '@/lib/app-drawer'
import { rememberOpened } from '@/lib/drawer-memory'

import styles from './app-drawer.module.css'
import { AppLink } from './app-link'
import type { Pointed } from './use-light'

// The last icon to arrive waits no longer than this many before it, so more
// projects never make a slower drawer.
const LAST_IN = 11

// A plain property, not a custom one: a custom one is inherited, so every
// project's icon and word would be styled on their own instead of sharing.
const arrival = (n: number): CSSProperties => ({
  animationDelay: `${70 + Math.min(n, LAST_IN) * 34}ms`,
})

// Every project on the sheet, group by group, each a link.
export function Shelves({
  sections,
  fresh,
  pointed,
  typed,
  bodyRef,
  grid,
  arrange,
  onPoint,
  onUnpoint,
  onOpen,
}: {
  sections: readonly {
    id: DrawerSection['id'] | 'found'
    title: string
    items: DrawerItem[]
  }[]
  fresh: readonly string[]
  pointed: Pointed | null
  // These are the matches of what you typed, best first.
  typed: boolean
  bodyRef: Ref<HTMLDivElement>
  // The sheet's own gestures over the grid.
  grid: ComponentProps<'div'>
  // The way into Подреди, on the line of the first group's name.
  arrange: ReactNode
  onPoint: (item: DrawerItem, place: string, at?: HTMLElement) => void
  onUnpoint: (after?: number) => void
  onOpen: (item: DrawerItem, app: HTMLElement) => void
}) {
  // Where each group starts in the count of every project on the sheet.
  const starts = sections.map((_, s) =>
    sections.slice(0, s).reduce((n, section) => n + section.items.length, 0),
  )

  return (
    <div ref={bodyRef} id="app-drawer-body" className={styles.body} {...grid}>
      {sections.map((section, s) => (
        <section
          key={section.id}
          aria-labelledby={`app-drawer-${section.id}`}
          data-section={section.id}
        >
          <div className={styles.groupHead} style={arrival(starts[s])}>
            <h3 id={`app-drawer-${section.id}`} className={styles.groupTitle}>
              {section.title}
            </h3>
            {s === 0 && !typed && arrange}
          </div>
          {section.items.length === 0 ? (
            <p className={styles.none}>
              Няма такъв проект. Пробвай с друга дума.
            </p>
          ) : (
            <ul className={styles.grid}>
              {section.items.map((item, n) => (
                <li
                  key={item.slug}
                  className={styles.cell}
                  style={arrival(starts[s] + n)}
                >
                  <AppLink
                    item={item}
                    fresh={section.id !== 'recent' && fresh.includes(item.slug)}
                    small={section.id === 'recent'}
                    // While you type, the one that Enter opens steps forward.
                    pointed={
                      pointed
                        ? pointed.item.slug === item.slug &&
                          pointed.place === section.id
                        : typed && n === 0
                    }
                    onPoint={(at) => onPoint(item, section.id, at)}
                    onUnpoint={onUnpoint}
                    onOpen={(app) => onOpen(item, app)}
                    onOpenAside={() => rememberOpened(item.slug)}
                  />
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  )
}
