'use client'

import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'

import { paths } from '@/lib/paths'

const useEnglish = () => usePathname() === paths.english()

// <html>, in the language of the page it holds. A root layout is not told
// its path, and one root layout per language would move every route into a
// group and turn each step to and from /en into a full page load. A client
// component does know the path, on the server too, so the static HTML of
// /en already says lang="en", and React keeps the attribute right when you
// go from one page to another.
export function Html({
  className,
  children,
}: {
  className: string
  children: ReactNode
}) {
  return (
    <html
      lang={useEnglish() ? 'en' : 'bg'}
      className={className}
      suppressHydrationWarning
    >
      {children}
    </html>
  )
}

// What stands around every page, in the page's own language.
export function InLanguage({ bg, en }: { bg: ReactNode; en: ReactNode }) {
  return useEnglish() ? en : bg
}
