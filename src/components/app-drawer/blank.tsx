import {
  type KeyboardEvent,
  type RefObject,
  useLayoutEffect,
  useRef,
} from 'react'

import { accent } from '@/lib/accent'
import type { DrawerItem } from '@/lib/app-drawer'

import styles from './app-drawer.module.css'

// The blank after "онова за" in the header. Point at a project and its
// за-фраза fills it; type, and what you type fills it and picks the projects
// below. A finger passes through the field to the header under it, so a
// phone never raises its keyboard by accident.
export function Blank({
  item,
  query,
  inputRef,
  onQuery,
  onKeyDown,
}: {
  item: DrawerItem | null
  query: string
  inputRef: RefObject<HTMLInputElement | null>
  onQuery: (query: string) => void
  onKeyDown: (e: KeyboardEvent<HTMLInputElement>) => void
}) {
  return (
    <div className={styles.fill} data-typed={query ? '' : undefined}>
      <Noun item={query ? null : item} />
      <input
        ref={inputRef}
        className={styles.field}
        type="text"
        value={query}
        onChange={(e) => onQuery(e.target.value)}
        onKeyDown={onKeyDown}
        aria-label="Намери проект"
        aria-describedby="app-drawer-keys"
        aria-controls="app-drawer-body"
        maxLength={40}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="none"
        spellCheck={false}
        enterKeyHint="go"
      />
      <span id="app-drawer-keys" hidden>
        Enter отваря първия, със стрелките избираш друг, Escape изчиства.
      </span>
    </div>
  )
}

// A rule until a project is pointed at, then that project's за-фраза in its
// colour. For the eye only; every link says its whole phrase in its own name.
function Noun({ item }: { item: DrawerItem | null }) {
  const ref = useRef<HTMLSpanElement>(null)

  // A за-фраза too long for what the header has left is scaled to fit it.
  useLayoutEffect(() => {
    const blank = ref.current
    const noun = blank?.firstElementChild
    if (!blank || !item || !(noun instanceof HTMLElement)) return
    const room = blank.clientWidth
    const needs = noun.offsetWidth
    noun.style.scale = needs > room && needs > 0 ? String(room / needs) : ''
  }, [item])

  return (
    <span ref={ref} className={styles.blank} aria-hidden="true">
      {item ? (
        <span key={item.slug} className={styles.noun} {...accent(item.hue)}>
          {item.za}
        </span>
      ) : (
        <span className={styles.rule} />
      )}
    </span>
  )
}
