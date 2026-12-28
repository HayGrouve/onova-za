'use client'

import { useEffect, useRef, useState } from 'react'

import { buttonVariants } from '@/components/ui/button'
import { site } from '@/lib/site'

import styles from './copy-address.module.css'

const WORDS = {
  bg: {
    copy: 'Копирай',
    what: 'адреса',
    copied: 'Копирано',
    done: 'Адресът е копиран.',
    refused:
      'Браузърът не позволи копиране. Маркирах адреса, копирай го оттук.',
  },
  en: {
    copy: 'Copy',
    what: 'the address',
    copied: 'Copied',
    done: 'The address is copied.',
    refused:
      'Your browser didn’t allow copying. The address is selected, so you can copy it from here.',
  },
}

// How long the button says that it worked, and how long the note stands that
// it did not. The address stays selected after it.
const SHOWN_MS = { copied: 4000, refused: 10_000 }

// The address in words with a button that copies it, for a computer where
// the button beside it opens nothing, because it has no mail program. It
// stands with every "Искам сайт" that has no address next to it. In the bar on
// a phone (`inBar`) it is smaller, and goes where the bar would get too tall:
// the page ends with the address anyway.
export function CopyAddress({
  lang = 'bg',
  inBar = false,
}: {
  lang?: keyof typeof WORDS
  inBar?: boolean
}) {
  const words = WORDS[lang]
  const address = useRef<HTMLSpanElement>(null)
  // A new object for each press, so that a second one starts the time again.
  const [press, setPress] = useState<{ result: 'copied' | 'refused' }>()
  const result = press?.result

  useEffect(() => {
    if (!press) return
    const timer = setTimeout(() => setPress(undefined), SHOWN_MS[press.result])
    return () => clearTimeout(timer)
  }, [press])

  const copy = async () => {
    try {
      // Missing altogether in some in-app browsers, which lands below too.
      await navigator.clipboard.writeText(site.author.email)
      setPress({ result: 'copied' })
    } catch {
      if (address.current) {
        window.getSelection()?.selectAllChildren(address.current)
      }
      setPress({ result: 'refused' })
    }
  }

  return (
    <div className={`${styles.line} ${inBar ? styles.inBar : ''}`}>
      <span ref={address} className={`address ${styles.address}`}>
        {site.author.email}
      </span>
      <button
        type="button"
        onClick={() => void copy()}
        className={buttonVariants({ variant: 'quiet', size: 'sm' })}
      >
        {result === 'copied' ? (
          words.copied
        ) : (
          <>
            {words.copy}
            <span className="sr-only"> {words.what}</span>
          </>
        )}
      </button>
      <span
        role="status"
        className={result === 'refused' ? styles.note : 'sr-only'}
      >
        {result === 'copied' && words.done}
        {result === 'refused' && words.refused}
      </span>
    </div>
  )
}
