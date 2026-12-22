import type { CSSProperties } from 'react'

import { fit, widthAt } from '@/lib/stretch'

import styles from './noun.module.css'

// Every noun on the board is painted to one width, however long the word:
// this many times its own height. The face has a width axis, so кафето
// spreads and клиентите stands closer; застраховките is set smaller too.
export const NOUN_EMS = 6.4

// The same for a tight one, where a phone has no more room.
const TIGHT_EMS = 5.4

// The face has one weight, and past this its strokes look thin beside a word
// that is not stretched. So a short word is not opened further: it is set a
// little larger, up to GROWN times, and one shorter than that stays short.
export const WIDEST = 125
const GROWN = 1.1

type Set = { at: number; scale: number; short: boolean }

function solve(text: string, ems: number): Set {
  const { at, scale } = fit(text, ems)
  if (at <= WIDEST) return { at, scale, short: false }
  const grow = Math.floor((ems / widthAt(text, WIDEST)) * 1000) / 1000
  return { at: WIDEST, scale: Math.min(GROWN, grow), short: grow > GROWN }
}

// For a noun on one line, however many words it has (the hero's blank).
export function nounStyle(za: string) {
  const { at, scale } = solve(za, NOUN_EMS)
  return {
    fontStretch: `${at}%`,
    fontSize: scale === 1 ? undefined : `${scale}em`,
  }
}

// One word is one line. If one of two is too short to be as wide as the
// other, both are set alike.
function solveLines(words: readonly string[], ems: number): Set[] {
  const lines = words.map((word) => solve(word, ems))
  if (lines.length === 1 || !lines.some(({ short }) => short)) return lines
  const alike = {
    at: Math.min(...lines.map(({ at }) => at)),
    scale: Math.min(...lines.map(({ scale }) => scale)),
    short: true,
  }
  return lines.map(() => alike)
}

// A за-фраза filling a blank as wide as --noun-w (by default, all of its
// container). One of two words takes two lines, each as wide as the other.
// `tight`: on a phone the letters stand closer, so in the same room they are
// taller.
export function Noun({
  za,
  tight = false,
  className,
}: {
  za: string
  tight?: boolean
  className?: string
}) {
  const words = za.split(' ')
  const lines = solveLines(words, NOUN_EMS)
  const close = tight ? solveLines(words, TIGHT_EMS) : undefined
  return (
    <span
      className={className ? `${styles.noun} ${className}` : styles.noun}
      data-tight={tight ? '' : undefined}
    >
      {words.map((word, i) => (
        <span key={word}>
          {i > 0 && ' '}
          <span
            className={styles.line}
            style={
              {
                '--at': `${lines[i].at}%`,
                '--size': `${lines[i].scale}em`,
                '--tight-at': close && `${close[i].at}%`,
                '--tight-size': close && `${close[i].scale}em`,
              } as CSSProperties
            }
          >
            {word}
          </span>
        </span>
      ))}
    </span>
  )
}
