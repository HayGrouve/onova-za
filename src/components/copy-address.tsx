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

// How long the button says that it worked.
const COPIED_MS = 4000

// The address in words with a button that copies it, for a computer where
// the button beside it opens nothing, because it has no mail program. It
// stands with every "Искам сайт" that has no address next to it.
export function CopyAddress({ lang = 'bg' }: { lang?: keyof typeof WORDS }) {
  const words = WORDS[lang]
  const address = useRef<HTMLSpanElement>(null)
  const [result, setResult] = useState<'copied' | 'refused'>()

  useEffect(() => {
    if (result !== 'copied') return
    const timer = setTimeout(() => setResult(undefined), COPIED_MS)
    return () => clearTimeout(timer)
  }, [result])

  const copy = async () => {
    try {
      // Missing altogether in some in-app browsers, which lands below too.
      await navigator.clipboard.writeText(site.author.email)
      setResult('copied')
    } catch {
      if (address.current) {
        window.getSelection()?.selectAllChildren(address.current)
      }
      setResult('refused')
    }
  }

  return (
    <div className={styles.line}>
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
