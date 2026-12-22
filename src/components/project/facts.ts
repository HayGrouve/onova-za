import { ArrowUpRight, DownloadSimple } from '@phosphor-icons/react/dist/ssr'

import { domain } from '@/lib/domain'
import type { Project } from '@/lib/project-schema'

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

// Whether you sign in, in a word and in a sentence. Client work says
// nothing: its sign-in is the client's.
export function signIn(
  p: Project,
): { label: string; note: string } | undefined {
  if (p.owner === 'client') return undefined
  if (p.akaunt) {
    return {
      label: 'С Акаунт',
      note: 'Влизаш веднъж с Акаунта и си вътре във всички проекти с Вход.',
    }
  }
  return {
    label: 'Без Вход',
    note:
      p.type === 'desktop'
        ? 'Сваляш на компютъра си и ползваш, без Вход.'
        : 'Отваряш и ползваш, без Вход.',
  }
}

// Why there is nothing to open, instead of a dead button.
export function noLinkReason(p: Project) {
  if (p.status === 'archived') return 'Вече не е онлайн. Стои тук за спомен.'
  if (p.type === 'system')
    return 'Затворена система, само за хората, които я ползват.'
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
