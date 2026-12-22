import type { Project } from './project-schema'

// Новини: one dated sentence about a real change in a project (GLOSSARY.md).
// They live in the project's own file, newest first, and speak up for 90
// days. After that a line saying "new" would say the opposite.
export const NEWS_DAYS = 90

const DAY = 24 * 60 * 60 * 1000

// Dates are Sofia dates, as the owner writes them, whatever the time zone of
// the build server or of the phone that asks.
const sofia = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Sofia',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})
export const sofiaDate = (now: Date) => sofia.format(now)

// Out already, and less than 90 days ago.
export function isRecentNews(date: string, now: Date) {
  const age = (Date.parse(sofiaDate(now)) - Date.parse(date)) / DAY
  return age >= 0 && age < NEWS_DAYS
}

export type NewsLine = {
  project: Project
  date: string
  text: string
}

// Every recent line of every project in one list, newest first. Lines from
// the same day keep the order of the registry.
export function recentNews(
  projects: readonly Project[],
  now: Date,
): NewsLine[] {
  return projects
    .flatMap((project) =>
      (project.news ?? []).map((line) => ({ project, ...line })),
    )
    .filter((line) => isRecentNews(line.date, now))
    .sort((a, b) => b.date.localeCompare(a.date))
}
