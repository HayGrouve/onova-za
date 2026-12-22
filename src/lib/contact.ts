import { site } from './site'

// "Искам сайт" opens a letter with the questions already in it, so the first
// answer can say something useful. Nothing is promised in it.
const SUBJECT = 'Искам сайт'

const BODY = [
  'Здравей, Цветомир!',
  '',
  'С какво се занимаваш?',
  '',
  '',
  'Какво трябва да може човек на сайта ти?',
  '',
  '',
  'Имаш ли вече сайт или страница? Прати линк.',
  '',
  '',
  'До кога ти трябва, ако има срок?',
  '',
  '',
]

// RFC 6068: spaces as %20 (a "+" would stay a plus in the letter) and line
// breaks as %0D%0A. encodeURIComponent leaves ' ( ) ! * alone, which are all
// allowed there.
export const siteRequestMailto = `mailto:${site.author.email}?subject=${encodeURIComponent(
  SUBJECT,
)}&body=${encodeURIComponent(BODY.join('\r\n'))}`

export const mailto = `mailto:${site.author.email}`
