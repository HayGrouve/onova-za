import { fit } from '@/lib/stretch'

import styles from './noun.module.css'

// Every noun on the board is painted to one width, however long the word:
// this many times its own height. The face has a width axis, so кафето
// spreads and клиентите stands closer; застраховките is set smaller too.
export const NOUN_EMS = 6.4

// Past this the strokes thin out, so a very short word stays short.
const WIDEST = 165

const style = (at: number, scale: number) => ({
  fontStretch: `${Math.min(WIDEST, at)}%`,
  fontSize: scale < 1 ? `${scale}em` : undefined,
})

// For a noun on one line, however many words it has (the hero's blank).
export function nounStyle(za: string) {
  const { at, scale } = fit(za, NOUN_EMS)
  return style(at, scale)
}

// A за-фраза filling a blank as wide as --noun-w (by default, all of its
// container). One of two words takes two lines, each as wide as the other;
// if one of them is too short for that, both keep the longer one's width.
export function Noun({ za, className }: { za: string; className?: string }) {
  const words = za.split(' ')
  const fits = words.map((word) => fit(word, NOUN_EMS))
  const ragged = words.length > 1 && fits.some(({ at }) => at > WIDEST)
  const longest = {
    at: Math.min(...fits.map(({ at }) => at)),
    scale: Math.min(...fits.map(({ scale }) => scale)),
  }
  return (
    <span className={className ? `${styles.noun} ${className}` : styles.noun}>
      {words.map((word, i) => (
        <span key={word}>
          {i > 0 && ' '}
          <span
            className={styles.line}
            style={ragged ? style(longest.at, longest.scale) : nounStyle(word)}
          >
            {word}
          </span>
        </span>
      ))}
    </span>
  )
}
