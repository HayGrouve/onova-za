import { stretch } from '@/lib/stretch'

import styles from './noun.module.css'

// Every noun on the board is painted to one width, however long the word:
// this many times its own height. The face has a width axis, so кафето
// spreads and клиентите stands closer.
export const NOUN_EMS = 6.4

// Past this the strokes thin out, so a very short word stays short.
const WIDEST = 165

export const nounStretch = (word: string) =>
  `${Math.min(WIDEST, stretch(word, NOUN_EMS))}%`

// A за-фраза filling a blank as wide as --noun-w (by default, all of its
// container). One of two words takes two lines, each as wide as the other;
// if one of them is too short for that, both keep the longer one's width.
export function Noun({ za, className }: { za: string; className?: string }) {
  const words = za.split(' ')
  const widths = words.map((word) => stretch(word, NOUN_EMS))
  const ragged = words.length > 1 && Math.max(...widths) > WIDEST
  return (
    <span className={className ? `${styles.noun} ${className}` : styles.noun}>
      {words.map((word, i) => (
        <span key={word}>
          {i > 0 && ' '}
          <span
            className={styles.line}
            style={{
              fontStretch: ragged
                ? `${Math.min(...widths)}%`
                : nounStretch(word),
            }}
          >
            {word}
          </span>
        </span>
      ))}
    </span>
  )
}
