import { stretch, widthAt } from '@/lib/stretch'

import styles from './about.module.css'

// As wide as the hero's phrase on the home page: this many times the height
// of the first line.
const EMS = 6.4
// A short word is stretched this far, and what is still missing it makes up
// in size, so its strokes stay as heavy as the longer word's.
const WIDEST = 140

// A person's name painted like a shop sign: each word on its own line, all
// the lines equally wide. Solved here, on the server (lib/stretch.ts).
export function PaintedName({ name }: { name: string }) {
  return (
    <h1 className={styles.name}>
      {name.split(' ').map((word, i) => {
        const at = Math.min(WIDEST, stretch(word, EMS))
        return (
          <span key={word}>
            {i > 0 && ' '}
            <span
              className={styles.nameLine}
              style={{
                fontStretch: `${at}%`,
                fontSize: `${Math.round((EMS / widthAt(word, at)) * 1000) / 1000}em`,
              }}
            >
              {word}
            </span>
          </span>
        )
      })}
    </h1>
  )
}
