import { site } from './site'

// Who runs онова за, as the privacy policy and the terms name it (GDPR
// чл. 13, ЗЕТ чл. 4). The owner is a private individual and the one
// controller for the hub and every own project (#31, decision 3).
export const controller = {
  name: site.author.name,
  email: 'privacy@onovaza.com',
  address: 'София, Йордан Стратиев 1',
}

// The anchors of the project sections on /poveritelnost and /usloviya. Each
// project's footer or "Данни" screen links to its own, and Сметката's and
// Кухнята's old /privacy and /terms redirect to them, so never rename one.
// `imotite` is on /poveritelnost only: it has no Акаунт and no terms.
export type ProjectAnchor =
  'smetkata' | 'klientite' | 'kuhnyata' | 'kafeto' | 'imotite'

// `material` marks a change people must hear about: /vhod and /akaunt show it
// as a notice until 30 days after its date (#31, decision 10). The date is
// the day it takes effect, so a change dated ahead is announced from the
// release that adds it.
export type LegalChange = { date: string; text: string; material?: true }

// "В сила от" is the date of the newest entry. Add a new entry on top for
// every change; material changes also get a notice on /akaunt and /vhod for
// 30 days (#31, decision 10).
export const privacyChanges: readonly LegalChange[] = [
  {
    date: '2026-12-16',
    text: 'Уточнено, че файловете и снимките не влизат в изтеглянето от Онова за клиентите и Онова за кухнята.',
  },
  {
    date: '2026-12-16',
    text: 'Уточнено кога се изтрива копието на Онова за клиентите в телефона.',
  },
  {
    date: '2026-12-16',
    text: 'Допълнен списъкът на бисквитките и на това, което стои в браузъра, с проверките на Clerk и Cloudflare при вход.',
  },
  {
    date: '2026-12-16',
    text: 'Добавен раздел за Онова за имотите и абзац за списъка за къмпинг.',
  },
  {
    date: '2026-12-14',
    text: 'Добавен раздел за броенето на посещенията на onovaza.com.',
  },
  {
    date: '2026-12-14',
    text: 'Добавен абзац за буквата на Акаунта в менюто.',
  },
  { date: '2026-11-25', text: 'Добавен раздел за Онова за кафето.' },
  { date: '2026-11-25', text: 'Добавен раздел за Онова за кухнята.' },
  { date: '2026-11-25', text: 'Добавен раздел за Онова за клиентите.' },
  { date: '2026-11-25', text: 'Добавен раздел за Онова за сметката.' },
  { date: '2026-11-06', text: 'Публикувана.' },
]

export const termsChanges: readonly LegalChange[] = [
  { date: '2026-11-25', text: 'Добавен раздел за Онова за кафето.' },
  { date: '2026-11-25', text: 'Добавен раздел за Онова за кухнята.' },
  { date: '2026-11-25', text: 'Добавен раздел за Онова за клиентите.' },
  { date: '2026-11-25', text: 'Добавен раздел за Онова за сметката.' },
  { date: '2026-11-06', text: 'Публикувани.' },
]

// /obrabotvane-na-danni, the processing terms for businesses in Клиентите.
// Changes there are announced 30 days ahead (#33, decision 20): date them at
// least 30 days after the release and mark them material.
export const processingChanges: readonly LegalChange[] = [
  { date: '2026-11-25', text: 'Публикувани.' },
]

export const effectiveDate = (changes: readonly LegalChange[]) =>
  changes[0].date

const pages = ['privacy', 'terms', 'processing'] as const
export type LegalChanges = Record<
  (typeof pages)[number],
  readonly LegalChange[]
>
export type LegalNotice = LegalChange & { page: keyof LegalChanges }

// All that /vhod and /akaunt need: the changes that ask for a notice.
export const materialChanges: LegalChanges = {
  privacy: privacyChanges.filter((c) => c.material),
  terms: termsChanges.filter((c) => c.material),
  processing: processingChanges.filter((c) => c.material),
}

const NOTICE_DAYS = 30
const DAY_MS = 24 * 60 * 60 * 1000

// The material changes still inside their 30 days on `now`, newest first.
// Empty at launch: no change is material yet.
export function legalNotices(
  now: Date,
  changes: LegalChanges = materialChanges,
): LegalNotice[] {
  return pages
    .flatMap((page) =>
      changes[page].filter((c) => c.material).map((c) => ({ ...c, page })),
    )
    .filter(
      (c) =>
        now.getTime() <
        Date.parse(`${c.date}T00:00:00Z`) + NOTICE_DAYS * DAY_MS,
    )
    .sort((a, b) => b.date.localeCompare(a.date))
}

const dateFormat = new Intl.DateTimeFormat('bg', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

// "6 ноември 2026 г."
export const formatLegalDate = (iso: string) =>
  dateFormat.format(new Date(`${iso}T00:00:00Z`))
