import { Sofia_Sans } from 'next/font/google'
import localFont from 'next/font/local'

// Everything you read. Sofia Sans (Lettersoup, Sofia) draws Bulgarian
// Cyrillic forms by default.
export const textFont = Sofia_Sans({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-text',
  display: 'swap',
})

// Nouns, headings and the large buttons. Science Gothic (OFL, co-designed in
// Varna), cut down to one weight and the width axis: Google's own file is
// 137 KB with the axis, this one is 25 KB. It holds the Bulgarian alphabet,
// ASCII and a few signs, with the Bulgarian letter shapes as the default
// ones, so they are right even where `lang` is lost (share images). Any
// other letter falls back to Sofia Sans.
// `stretch()` in lib/stretch.ts picks a width for a word.
export const displayFont = localFont({
  src: '../fonts/ScienceGothic-Bulgarian.woff2',
  weight: '800',
  variable: '--font-display',
  display: 'swap',
  declarations: [{ prop: 'font-stretch', value: '50% 200%' }],
})

export const fontVariables = [textFont.variable, displayFont.variable].join(' ')
