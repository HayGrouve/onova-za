import {
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
  type Ref,
  useDeferredValue,
} from 'react'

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
  arriving,
  bodyRef,
  grid,
  arrange,
  close,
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
  // The drawer is on its way up.
  arriving: boolean
  bodyRef: Ref<HTMLDivElement>
  // The sheet's own gestures over the grid.
  grid: ComponentProps<'div'>
  // The way into Подреди, on the line of a group's name.
  arrange: ReactNode
  // The way out, on the first line, for whoever has no header.
  close: ReactNode
  onPoint: (item: DrawerItem, place: string, at?: HTMLElement) => void
  onUnpoint: (after?: number) => void
  onOpen: (item: DrawerItem, app: HTMLElement) => void
}) {
  // Where each group starts in the count of the projects that arrive one
  // after another. The last few you opened are not among them.
  const starts = sections.map((_, s) =>
    sections
      .slice(0, s)
      .filter((section) => section.id !== 'recent')
      .reduce((n, section) => n + section.items.length, 0),
  )
  // Подреди stands on the first group it can arrange: beside "Последно
  // отваряни" it would read as a way to arrange those.
  const first = sections.findIndex((section) => section.id !== 'recent')
  // Those are copies of what is on the sheet anyway, so they do not hold it
  // back: first only their words, in their places, and the icons and the
  // links right after, before the sheet is up.
  const copies = useDeferredValue(true, !arriving)

  return (
    <div ref={bodyRef} id="app-drawer-body" className={styles.body} {...grid}>
      {sections.map((section, s) => (
        <section
          key={section.id}
          aria-labelledby={`app-drawer-${section.id}`}
          data-section={section.id}
        >
          <div
            className={styles.groupHead}
            style={arrival(starts[s])}
            data-tools={s === first && !typed ? '' : undefined}
          >
            <h3 id={`app-drawer-${section.id}`} className={styles.groupTitle}>
              {section.title}
            </h3>
            {s === first && !typed && arrange}
            {s === 0 && close}
          </div>
          {section.items.length === 0 ? (
            <p className={styles.none}>
              Няма такъв проект. Опитай с друга дума.
            </p>
          ) : (
            <ul className={styles.grid}>
              {section.items.map((item, n) => (
                <li
                  key={item.slug}
                  className={styles.cell}
                  style={
                    section.id === 'recent' ? undefined : arrival(starts[s] + n)
                  }
                >
                  {section.id === 'recent' && !copies ? (
                    <span className={styles.app}>
                      <span className={styles.iconWrap} />
                      <span className={styles.label}>{item.za}</span>
                    </span>
                  ) : (
                    <AppLink
                      item={item}
                      fresh={
                        section.id !== 'recent' && fresh.includes(item.slug)
                      }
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
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  )
}
