import { useEffect, useEffectEvent, useSyncExternalStore } from 'react'

// Ctrl K (⌘ K on a Mac) opens the drawer from anywhere on the site.
//
// Why not one bare key, like "/": a shortcut made of a single character has
// to come with a way to turn it off (WCAG 2.1.4). It fires when someone
// dictates to the browser, a screen reader keeps single keys for itself, and
// on the Bulgarian БДС layout the "/" key types "б". Ctrl K is what people
// already press to find something on a site. It takes the place of the
// browser's own jump to the address bar, which keeps its other keys (Ctrl L,
// Ctrl E).

const isMac = () => /mac|iphone|ipad/i.test(navigator.platform)

const subscribe = () => () => {}

// The modifier as the keyboard in front of you prints it. The server does not
// know, so it says the common one; the tab keeps room for either.
export const useModifier = () =>
  useSyncExternalStore(
    subscribe,
    () => (isMac() ? '⌘' : 'Ctrl'),
    () => 'Ctrl',
  )

export function isOpenKey(
  e: Pick<
    KeyboardEvent,
    'key' | 'code' | 'ctrlKey' | 'metaKey' | 'altKey' | 'shiftKey'
  >,
  mac: boolean,
) {
  if (e.altKey || e.shiftKey) return false
  if (mac ? !e.metaKey || e.ctrlKey : !e.ctrlKey || e.metaKey) return false
  // On a Latin layout the letter decides, wherever it sits (Dvorak). With a
  // Bulgarian one on, the letter is Cyrillic, and the key is the one with K
  // printed on it, whether the layout is БДС or phonetic.
  return /^[a-z]$/i.test(e.key)
    ? e.key.toLowerCase() === 'k'
    : e.code === 'KeyK'
}

// Types of <input> that take no text.
const NO_TEXT = /^(button|checkbox|color|file|image|radio|range|reset|submit)$/

function takesText(target: EventTarget | undefined) {
  if (!(target instanceof HTMLElement)) return false
  if (target.isContentEditable) return true
  if (target instanceof HTMLInputElement) return !NO_TEXT.test(target.type)
  return Boolean(target.closest('textarea, select, [role="textbox"]'))
}

const someDialogIsOpen = () =>
  [
    ...document.querySelectorAll<HTMLElement>(
      '[role="dialog"], [role="alertdialog"], dialog[open]',
    ),
  ].some((el) => el.getClientRects().length > 0)

// `open`: the drawer is up, so the key is for its own field.
export function useOpenKey(
  open: boolean,
  onOpen: () => void,
  onAgain: () => void,
) {
  const pressed = useEffectEvent((e: KeyboardEvent) => {
    if (e.defaultPrevented || !isOpenKey(e, isMac())) return
    if (open) {
      e.preventDefault()
      onAgain()
      return
    }
    // Into the shadow tree of whatever has the focus, if it has one.
    if (takesText(e.composedPath()[0]) || someDialogIsOpen()) return
    e.preventDefault()
    if (!e.repeat) onOpen()
  })

  useEffect(() => {
    const listen = (e: KeyboardEvent) => pressed(e)
    window.addEventListener('keydown', listen)
    return () => window.removeEventListener('keydown', listen)
  }, [])
}
