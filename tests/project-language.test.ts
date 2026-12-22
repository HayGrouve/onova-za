import { describe, expect, it } from 'vitest'

import { uiLanguageLabel } from '@/components/project/facts'
import { projects } from '@/lib/projects'

describe('uiLanguageLabel', () => {
  it('names both languages of a project with a switch', () => {
    expect(uiLanguageLabel({ uiLanguage: 'both' })).toBe(
      'На български и на английски',
    )
  })

  it('says nothing for a project in Bulgarian', () => {
    expect(uiLanguageLabel({ uiLanguage: 'bg' })).toBeUndefined()
  })

  it('tells a Bulgarian visitor when the screens are in English', () => {
    expect(uiLanguageLabel({ uiLanguage: 'en' })).toBe(
      'Екраните са на английски',
    )
  })

  it('names the language of every project that is not in Bulgarian', () => {
    const dictum = projects.find((p) => p.slug === 'dictum')
    expect(dictum && uiLanguageLabel(dictum)).toBe('Екраните са на английски')
    for (const p of projects.filter((p) => p.uiLanguage !== 'bg')) {
      expect(uiLanguageLabel(p), p.slug).toBeTruthy()
    }
  })
})
