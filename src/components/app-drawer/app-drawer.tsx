'use client'

import { ArrowDownIcon, XIcon } from '@phosphor-icons/react'
import { Dialog } from 'radix-ui'
import { type KeyboardEvent, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'

import { InLanguage } from '@/components/language'
import { Button } from '@/components/ui/button'
import {
  type DrawerGroup,
  type DrawerItem,
  drawerSections,
  freshNews,
} from '@/lib/app-drawer'
import { layCells, step } from '@/lib/drawer-grid'
import {
  type DrawerMemory,
  readDrawerMemory,
  rememberOpened,
  rememberVisit,
  writePins,
} from '@/lib/drawer-memory'
import { searchDrawer } from '@/lib/drawer-search'

import styles from './app-drawer.module.css'
import type { Arrange as ArrangeMode } from './arrange'
import { Blank } from './blank'
import { cleanUrl, rememberLaunch, useLaunch } from './launch'
import { Shelves } from './shelves'
import { useBack } from './use-back'
import { useIconsAhead } from './use-icons-ahead'
import { useLight } from './use-light'
import { useModifier, useOpenKey } from './use-open-key'
import { usePull } from './use-pull'
import { useSheetDrag } from './use-sheet-drag'

// Подреди is for the few who come back, so its code comes when it is asked
// for. Pointing at the button is asking.
const loadArrange = () => import('./arrange')

// One opening of the drawer. What it remembers is read once, as it opens:
// what you do in it shows the next time, never under your finger.
type Opening = {
  memory: DrawerMemory
  query: string
  // Подреди instead of the projects' links.
  arranging: boolean
  // Something has changed on the sheet since it opened, so what is drawn
  // anew stands there at once instead of arriving.
  stirred: boolean
}

const opened = (memory: DrawerMemory): Opening => ({
  memory,
  query: '',
  arranging: false,
  stirred: false,
})

export function AppDrawer({ groups }: { groups: DrawerGroup[] }) {
  const launched = useLaunch()
  // What you last asked for; until then, what the launch says.
  const [asked, setAsked] = useState<boolean | null>(null)
  const open = asked ?? launched.open
  const [current, setCurrent] = useState<Opening | null>(null)
  const opening = current ?? opened(launched.memory)
  const { memory, query, arranging } = opening
  const change = (part: Partial<Opening>) =>
    setCurrent((was) => ({
      ...(was ?? opened(launched.memory)),
      stirred: true,
      ...part,
    }))

  const [Arrange, setArrange] = useState<typeof ArrangeMode | null>(null)
  const [said, setSaid] = useState('')

  const tabRef = useRef<HTMLButtonElement>(null)
  const sheetRef = useRef<HTMLDivElement>(null)
  const scrimRef = useRef<HTMLDivElement>(null)
  const fieldRef = useRef<HTMLInputElement>(null)
  const arrangeRef = useRef<HTMLButtonElement>(null)
  const doneRef = useRef<HTMLButtonElement>(null)
  // Подреди takes Escape first, while something is lifted.
  const escapeRef = useRef<(() => boolean) | null>(null)
  const closingForNav = useRef(false)
  // Opened with the key: the field takes the focus, and closing gives it
  // back to what had it.
  const keyed = useRef<{ from: Element | null } | null>(null)

  const { reset, settled, grip, grid, watchTouch } = useSheetDrag(
    sheetRef,
    scrimRef,
    () => setAsked(false),
  )
  const { lightRef, burstRef, pointed, point, unpoint, follow, burst } =
    useLight(sheetRef)
  const modifier = useModifier()

  function openDrawer() {
    closingForNav.current = false
    reset()
    unpoint()
    setSaid('')
    setCurrent(opened(readDrawerMemory()))
    setAsked(true)
  }
  const pull = usePull(() => {
    keyed.current = null
    openDrawer()
  })
  useOpenKey(
    open,
    () => {
      keyed.current = { from: document.activeElement }
      openDrawer()
    },
    () => fieldRef.current?.select(),
  )

  useEffect(() => {
    rememberLaunch()
    // A beat later: Next takes over history.replaceState in an effect of
    // its router, and a parent's effects run after a child's.
    const later = window.setTimeout(cleanUrl)
    return () => window.clearTimeout(later)
  }, [])

  useIconsAhead(groups)

  const all = groups.flatMap((group) => group.items)
  useEffect(() => {
    if (!open) return
    rememberVisit(
      groups.flatMap((group) => group.items),
      launched.launcher,
    )
  }, [open, groups, launched.launcher])

  // Where the drawer is what the hub started with there is nothing under it
  // to go back to, so Back does what it does in any app.
  useBack(open && asked === true, () => {
    // Back is for the drawer, not for a word in it.
    if (!arranging || !stepBack()) setAsked(false)
  })

  if (groups.length === 0) return null

  const found = searchDrawer(all, query)
  const sections = found
    ? [{ id: 'found' as const, title: 'Намерени', items: found }]
    : drawerSections(groups, {
        pins: memory.pins,
        // The first time the hub starts as a launcher it shows what there
        // is, not what you did elsewhere.
        recent:
          launched.launcher && !memory.visit?.launcher ? [] : memory.recent,
      })
  const fresh = freshNews(all, memory.visit, new Date(memory.at))

  function onQuery(next: string) {
    const sheet = sheetRef.current
    // Fewer projects must not pull the sheet, and the field with it, down.
    if (sheet && !query)
      sheet.style.minHeight = `${sheet.getBoundingClientRect().height}px`
    if (sheet && !next) sheet.style.minHeight = ''
    unpoint()
    change({ query: next })
  }

  const links = () => [
    ...(sheetRef.current?.querySelectorAll<HTMLElement>('[data-app]') ?? []),
  ]

  function onFieldKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.nativeEvent.isComposing) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      links()[0]?.focus()
    } else if (e.key === 'Enter' && found) {
      e.preventDefault()
      links()[0]?.click()
    }
  }

  // Letters go to the field from anywhere on the sheet; the arrows walk the
  // grid.
  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (arranging || e.defaultPrevented) return
    if (e.ctrlKey || e.metaKey || e.altKey) return
    if (e.target === fieldRef.current) return
    const letter = e.key.length === 1 && e.key !== ' '
    if (letter || (e.key === 'Backspace' && query)) {
      // The focus moves before the key is typed, so the field gets it.
      fieldRef.current?.focus()
      return
    }
    const apps = links()
    const from = apps.indexOf(e.target as HTMLElement)
    if (from < 0) {
      if (e.key === 'ArrowDown' && e.target === sheetRef.current) {
        e.preventDefault()
        apps[0]?.focus()
      }
      return
    }
    const cells = layCells(sections.map((section) => section.items))
    const to = step(cells, from, e.key)
    if (to === undefined) return
    e.preventDefault()
    if (e.key === 'ArrowUp' && to === from) fieldRef.current?.focus()
    else apps[to]?.focus()
  }

  async function startArranging() {
    try {
      const loaded = await loadArrange()
      setArrange(() => loaded.Arrange)
      unpoint()
      change({ arranging: true, query: '' })
    } catch {
      setSaid(
        'Подреждането не успя да се зареди. Провери връзката си и опитай пак.',
      )
    }
  }

  function stopArranging() {
    flushSync(() => change({ arranging: false }))
    arrangeRef.current?.focus()
  }

  // One step back at a time: what is lifted, then Подреди, then what you
  // typed. Undefined when the next step is out of the drawer.
  function stepBack() {
    if (arranging) {
      if (!escapeRef.current?.()) stopArranging()
      return true
    }
    if (!query) return false
    onQuery('')
    fieldRef.current?.focus()
    return true
  }
  function openProject(item: DrawerItem, app: HTMLElement) {
    burst(item, app)
    rememberOpened(item.slug)
    if (item.external) {
      if (query) onQuery('')
      return
    }
    closingForNav.current = true
    setAsked(false)
  }

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (next) openDrawer()
        else setAsked(false)
      }}
    >
      <button
        ref={tabRef}
        type="button"
        className={styles.trigger}
        data-drawer-tab=""
        // Its own layer in a view transition, like the header, so a morphing
        // cover passes under it. Set here because a CSS module would rename
        // it.
        style={{ viewTransitionName: 'app-drawer-trigger' }}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-keyshortcuts="Control+K Meta+K"
        data-open={open ? '' : undefined}
        {...pull}
      >
        <span className={styles.grab} aria-hidden="true" />
        <InLanguage
          bg="Приложения"
          en={
            <span>
              Apps
              <span className="sr-only"> (in Bulgarian)</span>
            </span>
          }
        />
        {/* For people with a keyboard only (.keys). */}
        <kbd className={styles.keys} aria-hidden="true">
          <span className={styles.modifier}>{modifier}</span>K
        </kbd>
      </button>

      <Dialog.Portal>
        <Dialog.Overlay ref={scrimRef} className={styles.scrim} />
        <Dialog.Content
          ref={sheetRef}
          // Said here, not on a parent: the portal puts the sheet under
          // <body>, and the English page is not in Bulgarian.
          lang="bg"
          className={styles.sheet}
          data-launcher={launched.launcher ? '' : undefined}
          data-pointed={pointed ? '' : undefined}
          data-arriving={opening.stirred ? undefined : ''}
          tabIndex={-1}
          // The title names it; there is nothing more to describe.
          aria-describedby={undefined}
          // Focus goes to the sheet, not to its first button: a phone that
          // starts here should not show a ring before anything is touched.
          onOpenAutoFocus={(e) => {
            e.preventDefault()
            const first = keyed.current ? fieldRef.current : sheetRef.current
            first?.focus()
          }}
          onCloseAutoFocus={(e) => {
            e.preventDefault()
            const from = keyed.current?.from
            keyed.current = null
            if (closingForNav.current) {
              closingForNav.current = false
              return
            }
            const back =
              from instanceof HTMLElement &&
              from.isConnected &&
              from !== document.body
                ? from
                : tabRef.current
            back?.focus({ preventScroll: true })
          }}
          onEscapeKeyDown={(e) => {
            if (stepBack()) e.preventDefault()
          }}
          onTransitionEnd={(e) => {
            if (e.target === e.currentTarget) settled()
          }}
          onPointerMove={follow}
          onKeyDown={onKeyDown}
        >
          <div ref={lightRef} className={styles.light} aria-hidden="true">
            <span className={styles.spot} />
            <span ref={burstRef} className={styles.burst} />
          </div>

          <div className={styles.grip} {...grip}>
            <span className={styles.handle} aria-hidden="true" />
            <div
              className={styles.head}
              data-arranging={arranging ? '' : undefined}
            >
              <div className={styles.phrase}>
                <Dialog.Title className={styles.mark}>
                  <span className="sr-only">Приложенията на </span>
                  онова за
                </Dialog.Title>
                {!arranging && (
                  <Blank
                    item={pointed?.item ?? null}
                    query={query}
                    inputRef={fieldRef}
                    onQuery={onQuery}
                    onKeyDown={onFieldKey}
                  />
                )}
              </div>
              <div className={styles.ways}>
                {arranging && (
                  <Button
                    ref={doneRef}
                    size="sm"
                    className={styles.done}
                    onClick={stopArranging}
                  >
                    Готово
                  </Button>
                )}
                {/* One way out, named for where you are: on the site the X
                  closes the drawer; from the launcher the way leads to the
                  site and stands at the foot, by the thumb. */}
                {!launched.launcher && <CloseX />}
              </div>
            </div>
          </div>

          {arranging && Arrange ? (
            <Arrange
              groups={groups}
              pins={memory.pins}
              escapeRef={escapeRef}
              doneRef={doneRef}
              onPins={(pins) => {
                writePins(pins)
                change({ memory: { ...memory, pins } })
              }}
            />
          ) : (
            <Shelves
              sections={sections}
              fresh={fresh}
              pointed={pointed}
              typed={found !== null}
              arriving={!opening.stirred}
              bodyRef={watchTouch}
              grid={grid}
              onPoint={point}
              onUnpoint={unpoint}
              onOpen={openProject}
              // Where there is no mouse the header folds away and the X
              // stands here instead. The stylesheet shows one of the two.
              close={launched.launcher ? null : <CloseX />}
              arrange={
                <Button
                  ref={arrangeRef}
                  variant="quiet"
                  size="sm"
                  className={styles.arrange}
                  onPointerEnter={() => void loadArrange().catch(() => {})}
                  onFocus={() => void loadArrange().catch(() => {})}
                  onClick={() => void startArranging()}
                >
                  Подреди
                </Button>
              }
            />
          )}

          {/* Подреди has one of its own, for its own news. */}
          {!arranging && (
            <p role="status" className="sr-only">
              {found ? foundWords(found) : said}
            </p>
          )}
          {said && !arranging && (
            <p className={styles.note} aria-hidden="true">
              {said}
            </p>
          )}
          <InLanguage
            bg={null}
            en={
              <p lang="en" className={styles.note}>
                This list is in Bulgarian.
                {/* A finger cannot start a search (.field). */}
                <span className={styles.forKeys}>
                  {' '}
                  Search it in English if you like.
                </span>
              </p>
            }
          />
          {launched.launcher && !arranging && (
            <div className={styles.foot}>
              <Dialog.Close asChild>
                <Button variant="secondary">
                  Към сайта
                  <ArrowDownIcon weight="bold" aria-hidden="true" />
                </Button>
              </Dialog.Close>
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

const CloseX = () => (
  <Dialog.Close asChild>
    <Button
      variant="quiet"
      size="icon"
      className={styles.close}
      aria-label="Затвори"
    >
      <XIcon weight="bold" aria-hidden="true" />
    </Button>
  </Dialog.Close>
)

function foundWords(found: readonly DrawerItem[]) {
  if (found.length === 0) return 'Няма такъв проект.'
  const first = `Enter отваря онова за ${found[0].za}.`
  return found.length === 1 ? first : `${first} Намерени: ${found.length}.`
}
