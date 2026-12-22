import {
  type KeyboardEvent,
  type RefObject,
  useLayoutEffect,
  useRef,
} from 'react'

import { accent } from '@/lib/accent'
import type { DrawerItem } from '@/lib/app-drawer'
import { stretch } from '@/lib/stretch'

import styles from './app-drawer.module.css'

// A short word stays short of the end of the blank rather than thin out.
const WIDEST = 130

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

// Empty until a project is pointed at, then that project's за-фраза in its
// colour. For the eye only; every link says its whole phrase in its own name.
function Noun({ item }: { item: DrawerItem | null }) {
  const ref = useRef<HTMLSpanElement>(null)

  // Set as wide as the blank, by the width axis of the face, like the nouns
  // on the board. One still too long for it is scaled to fit.
  useLayoutEffect(() => {
    const blank = ref.current
    const noun = blank?.firstElementChild
    if (!blank || !item || !(noun instanceof HTMLElement)) return
    // To the hair: a rounded width would let it out past the rule.
    const room = parseFloat(getComputedStyle(blank).width)
    const ems = room / parseFloat(getComputedStyle(noun).fontSize)
    noun.style.fontStretch = `${Math.min(WIDEST, stretch(item.za, ems))}%`
    const needs = parseFloat(getComputedStyle(noun).width)
    noun.style.scale = needs > room ? String(room / needs) : ''
  }, [item])

  return (
    <span ref={ref} className={styles.blank} aria-hidden="true">
      {item && (
        <span key={item.slug} className={styles.noun} {...accent(item.hue)}>
          {item.za}
        </span>
      )}
    </span>
  )
}
