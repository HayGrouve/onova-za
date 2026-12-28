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
// release that adds it. Such a change also says when it was `announced`, and
// the page shows the text before and after it side by side. Once it is in
// force, drop `announced` and the old text.
export type LegalChange = {
  date: string
  text: string
  material?: true
  announced?: string
}

// "В сила от" is the date of the newest entry, changes dated ahead left out
// (the page names their date beside it). Add a new entry on top for
// every change; material changes also get a notice on /akaunt and /vhod for
// 30 days (#31, decision 10).
export const privacyChanges: readonly LegalChange[] = [
  {
    date: '2026-12-28',
    text: 'Допълнено какво пази Бързата сметка на Онова за сметката в браузъра и докога: Изход не я изтрива.',
  },
  {
    date: '2026-12-28',
    text: 'Уточнено кога след Изход се изтриват от браузъра копието на списъка в Онова за кухнята и ключът за Gemini в Онова за кафето.',
  },
  {
    date: '2026-12-22',
    text: 'Допълнено какво помни „Приложения“ в браузъра ти: закачените проекти, последно отваряните, видените новини и дали са се отворили сами.',
  },
  {
    date: '2026-12-22',
    text: 'Допълнено какво пазят Онова за сметката (името на банковата сметка, отстъпка, такса обслужване и плащане в брой) и Онова за кухнята (порции, линк към източника, купеното от списъка и копието му на устройството).',
  },
  {
    date: '2026-12-16',
    text: 'Уточнено, че линкът на приключена сметка в Онова за сметката не показва данните за плащане, и кога се изтрива снимка, която не е стигнала до сметка.',
  },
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
    material: true,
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
  {
    date: '2026-12-16',
    text: 'Уточнено, че линкът на приключена сметка в Онова за сметката не показва данните на домакина за плащане.',
  },
  { date: '2026-11-25', text: 'Добавен раздел за Онова за кафето.' },
  { date: '2026-11-25', text: 'Добавен раздел за Онова за кухнята.' },
  { date: '2026-11-25', text: 'Добавен раздел за Онова за клиентите.' },
  { date: '2026-11-25', text: 'Добавен раздел за Онова за сметката.' },
  { date: '2026-11-06', text: 'Публикувани.' },
]

// /obrabotvane-na-danni, the processing terms for businesses in Клиентите.
// Changes there are announced 30 days ahead (#33, decision 20): date them at
// least 30 days after the release and mark them material.
export const PROCESSING_FROM = '2027-01-16'
export const processingChanges: readonly LegalChange[] = [
  {
    date: PROCESSING_FROM,
    announced: '2026-12-16',
    text: 'Уточнено, че файловете и снимките не са в ZIP файла с данните и се запазват отделно, преди бизнесът да бъде изтрит. Уточнено и кога се изтрива копието на Клиентите в телефона.',
    material: true,
  },
  { date: '2026-11-25', text: 'Публикувани.' },
]

export const effectiveDate = (changes: readonly LegalChange[]) =>
  (changes.find((c) => !c.announced) ?? changes[0]).date

// When a page last changed: for a change dated ahead, the day it was added.
export const modifiedDate = (changes: readonly LegalChange[]) =>
  changes[0].announced ?? changes[0].date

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

// Until the day it takes effect a page "се променя"; from that day on it is
// changed. `many`: a page whose name is in the plural.
export const changeVerb = (date: string, today: string, many: boolean) =>
  date > today
    ? many
      ? 'се променят'
      : 'се променя'
    : many
      ? 'са променени'
      : 'е променена'

const dateFormat = new Intl.DateTimeFormat('bg', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

// "6 ноември 2026 г."
export const formatLegalDate = (iso: string) =>
  dateFormat.format(new Date(`${iso}T00:00:00Z`))

// The last day of the text that a change dated ahead replaces.
export const dayBefore = (iso: string) =>
  new Date(Date.parse(`${iso}T00:00:00Z`) - DAY_MS).toISOString().slice(0, 10)
