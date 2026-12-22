import { site } from './site'

// "Искам сайт" opens a letter that is already begun, so the first answer can
// say something useful. It is the client's own letter: every line is a
// sentence of theirs to finish, never a question put to me. Nothing is
// promised in it.
const SUBJECT = 'Искам сайт'

const BODY = [
  'Здравей, Цветомир!',
  '',
  'Занимавам се с:',
  '',
  'На сайта хората трябва да могат да:',
  '',
  'Сегашният ми сайт или страница:',
  '',
  'Трябва ми до (ако има срок):',
  '',
]

// The same from the English page, where a client and a recruiter both write.
const ENGLISH_SUBJECT = 'Hello from your site'

const ENGLISH_BODY = [
  'Hi Tsvetomir,',
  '',
  'Who I am and what I need:',
  '',
  'A site or job post to look at:',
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
