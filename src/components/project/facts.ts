import { ArrowUpRight, DownloadSimple } from '@phosphor-icons/react/dist/ssr'

import { domain } from '@/lib/domain'
import type { Project } from '@/lib/project-schema'
import { type ShelfId, shelves } from '@/lib/shelves'

// What a project page says about its project, read from the data: where it
// opens, whether you sign in, and why there is nothing to open when there
// is not.

// The things you can do with the project itself, the first one first.
// "Отвори" opens it where it lives; "Свали" is the one word for a download.
export type ProjectAction = {
  href: string
  label: string
  // Said to a screen reader after the label and "онова за {за}".
  where: string
  Icon: typeof ArrowUpRight
}

export function projectActions(p: Project): ProjectAction[] {
  const { live, download } = p.links
  const actions: ProjectAction[] = []
  if (live) {
    actions.push({
      href: live,
      label: 'Отвори',
      where: `на ${domain(live)}`,
      Icon: ArrowUpRight,
    })
  }
  if (download) {
    actions.push({
      href: download,
      label: 'Свали',
      where: `от ${domain(download)}`,
      Icon: DownloadSimple,
    })
  }
  return actions
}

// Sign-in follows the Рафт the home page files the project on, so the two
// can never disagree. Client work says nothing: its sign-in is the client's.
const SIGN_IN: Record<ShelfId, { label: string; note: string } | undefined> = {
  akaunt: {
    label: 'С Акаунт',
    note: 'Работи с Акаунт: влизаш веднъж и си вътре във всички проекти с Вход.',
  },
  'bez-vhod': {
    label: 'Без Вход',
    note: 'Без Вход: отваряш и ползваш веднага.',
  },
  'za-kompyutara': {
    label: 'Без Вход',
    note: 'Без Вход: сваляш на компютъра си и ползваш.',
  },
  'za-klienti': undefined,
}

export function signIn(p: Project) {
  const [shelf] = shelves([p])
  return shelf ? SIGN_IN[shelf.id] : undefined
}

// Why there is nothing to open, instead of a dead button.
export function noLinkReason(p: Project) {
  if (p.status === 'archived')
    return 'Вече не е онлайн. Тук е, за да се вижда как изглеждаше.'
  if (p.type === 'system')
    return 'Затворена система: вход имат само хората, които я ползват.'
  return 'Още няма публична версия.'
}

// The language of the project's own screens, said only when it is not
// Bulgarian: a visitor here reads Bulgarian and should know before opening.
const UI_LANGUAGE: Record<Project['uiLanguage'], string | undefined> = {
  bg: undefined,
  en: 'Екраните са на английски',
}

export function uiLanguageLabel(p: Pick<Project, 'uiLanguage'>) {
  return UI_LANGUAGE[p.uiLanguage]
}
