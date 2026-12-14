import type { Project } from './project-schema'

// Small facts about a project that more than one page words the same way.

// "Онова за кафето" under "онова за кафето" would say it twice, so the name
// is only shown where it is the product's own ("Dictum").
export const nameAddsSomething = (p: Pick<Project, 'name' | 'za'>) =>
  p.name.toLocaleLowerCase('bg') !== `онова за ${p.za}`

// Since when, in words: "от 2026" while it is still going, "2022 до 2024"
// once it has ended, and the one year when both are the same.
export function yearsLabel({ from, to }: Project['years']) {
  if (to === undefined) return `от ${from}`
  return to === from ? String(from) : `${from} до ${to}`
}

// "1 проект", "7 проекта": the count form Bulgarian uses after a number.
export const projectCount = (n: number) =>
  `${n} ${n === 1 ? 'проект' : 'проекта'}`
