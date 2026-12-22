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

// The same from the English page, where a client and a recruiter both write.
const ENGLISH_SUBJECT = 'Hello from your site'

const ENGLISH_BODY = [
  'Hi Tsvetomir,',
  '',
  'Who are you, and what do you need?',
  '',
  '',
  'Is there a site or a job post I should look at? Paste the link.',
  '',
  '',
]

// RFC 6068: spaces as %20 (a "+" would stay a plus in the letter) and line
// breaks as %0D%0A. encodeURIComponent leaves ' ( ) ! * alone, which are all
// allowed there.
const letter = (subject: string, body: readonly string[]) =>
  `mailto:${site.author.email}?subject=${encodeURIComponent(
    subject,
  )}&body=${encodeURIComponent(body.join('\r\n'))}`

export const siteRequestMailto = letter(SUBJECT, BODY)

export const englishMailto = letter(ENGLISH_SUBJECT, ENGLISH_BODY)

export const mailto = `mailto:${site.author.email}`
