// The letter in the header's Акаунт disc. The header never loads the sign-in
// library, so it cannot ask who you are; /vhod and /akaunt, which do load
// it, leave the first letter of your name here (components/akaunt/
// remember-initial) and the header reads it back. One letter, in this
// browser only, removed when you are signed out.
const KEY = 'onova-za:initial'

// The first letter of the name, or of the email when there is no name.
export function initialOf(name?: string | null, email?: string | null) {
  const source = name?.trim() || email?.trim() || ''
  const first = Array.from(source)[0] ?? ''
  return /\p{L}|\p{N}/u.test(first) ? first.toLocaleUpperCase('bg') : ''
}

const listeners = new Set<() => void>()

export function subscribeInitial(onChange: () => void) {
  listeners.add(onChange)
  window.addEventListener('storage', onChange)
  return () => {
    listeners.delete(onChange)
    window.removeEventListener('storage', onChange)
  }
}

// Storage can be blocked (private modes, strict settings): then there is
// simply no letter.
export function readInitial() {
  try {
    return window.localStorage.getItem(KEY) ?? ''
  } catch {
    return ''
  }
}

export function writeInitial(initial: string) {
  try {
    if (initial === readInitial()) return
    if (initial) window.localStorage.setItem(KEY, initial)
    else window.localStorage.removeItem(KEY)
  } catch {
    return
  }
  for (const notify of listeners) notify()
}
