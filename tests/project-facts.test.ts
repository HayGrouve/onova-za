import { describe, expect, it } from 'vitest'

import {
  nameAddsSomething,
  nameIsClient,
  projectCount,
  yearsLabel,
} from '@/lib/project-facts'

describe('nameAddsSomething', () => {
  it('is false when the name only repeats the за-фраза', () => {
    expect(nameAddsSomething({ name: 'Онова за кафето', za: 'кафето' })).toBe(
      false,
    )
  })

  it('is true for a name of its own', () => {
    expect(nameAddsSomething({ name: 'Dictum', za: 'приказките' })).toBe(true)
    expect(
      nameAddsSomething({ name: 'Списък за къмпинг', za: 'къмпинга' }),
    ).toBe(true)
  })
})

describe('nameIsClient', () => {
  it('is true when the name is the client', () => {
    expect(
      nameIsClient({
        name: 'Pops and Love',
        client: { name: 'Pops and Love' },
      }),
    ).toBe(true)
  })

  it('is true when one holds the other, either way round', () => {
    expect(
      nameIsClient({
        name: 'Мебели Андрей Какрински',
        client: { name: 'Андрей Какрински' },
      }),
    ).toBe(true)
    expect(
      nameIsClient({
        name: 'ДГ № 52 „Илинденче“',
        client: { name: 'ДГ № 52 „Илинденче“, София' },
      }),
    ).toBe(true)
  })

  it('ignores case and quote marks', () => {
    expect(
      nameIsClient({
        name: 'ДГ № 52 "Илинденче"',
        client: { name: 'дг № 52 „илинденче“' },
      }),
    ).toBe(true)
  })

  it('is false when the names differ or there is no client', () => {
    expect(
      nameIsClient({ name: 'Сладкарница', client: { name: 'Pops and Love' } }),
    ).toBe(false)
    expect(nameIsClient({ name: 'Dictum' })).toBe(false)
  })
})

describe('yearsLabel', () => {
  it('says since when while the project is still going', () => {
    expect(yearsLabel({ from: 2026 })).toBe('от 2026')
  })

  it('gives both years once it has ended, without a dash', () => {
    expect(yearsLabel({ from: 2022, to: 2024 })).toBe('2022 до 2024')
  })

  it('gives one year when it started and ended in the same one', () => {
    expect(yearsLabel({ from: 2023, to: 2023 })).toBe('2023')
  })
})

describe('projectCount', () => {
  it('uses the count form after a number', () => {
    expect(projectCount(1)).toBe('1 проект')
    expect(projectCount(2)).toBe('2 проекта')
    expect(projectCount(7)).toBe('7 проекта')
  })
})
