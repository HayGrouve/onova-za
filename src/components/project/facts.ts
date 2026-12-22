import type { Project } from '@/lib/project-schema'

// What a project page says about its project, read from the data: whether
// you sign in, and why there is nothing to open when there is not.

// Whether you sign in, in a word and in a sentence. Client work says
// nothing: its sign-in is the client's.
export function signIn(
  p: Project,
): { label: string; note: string } | undefined {
  if (p.owner === 'client') return undefined
  if (p.akaunt) {
    return {
      label: 'С Акаунт',
      note: 'С един Акаунт влизаш във всички мои проекти, които имат Вход.',
    }
  }
  return {
    label: 'Без Вход',
    note:
      p.type === 'desktop'
        ? 'Сваляш го на компютъра си и го ползваш направо, без Вход.'
        : 'Отваряш го и го ползваш направо, без Вход.',
  }
}

// A phone cannot run it, and "Свали" does not say so.
export const forComputer = (p: Pick<Project, 'type'>) =>
  p.type === 'desktop' ? 'За компютъра' : undefined

// Why there is nothing to open, instead of a dead button.
export function noLinkReason(p: Project) {
  if (p.status === 'archived') return 'Вече не е онлайн. Стои тук за спомен.'
  if (p.type === 'system')
    return 'Затворена система, достъпна само за хората, които работят с нея.'
  if (p.owner === 'client') return 'Още не е пуснат.'
  return 'Още няма публична версия.'
}

// The language of the project's own screens, said only when it is not
// Bulgarian: a visitor here reads Bulgarian and should know before opening.
const UI_LANGUAGE: Record<Project['uiLanguage'], string | undefined> = {
  bg: undefined,
  en: 'Интерфейсът е на английски',
  both: 'На български и на английски',
}

export function uiLanguageLabel(p: Pick<Project, 'uiLanguage'>) {
  return UI_LANGUAGE[p.uiLanguage]
}
