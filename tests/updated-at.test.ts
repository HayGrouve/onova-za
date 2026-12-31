import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

import { describe, expect, it } from 'vitest'

import { projects } from '@/lib/projects'

// `updatedAt` feeds the sitemap's lastmod and the page's dateModified, so it
// must move when the project's copy does. The check reads git: the newest
// commit that changed a project's index.ts may not be later than its
// `updatedAt`. Bump `updatedAt` in the same commit as the edit. A commit
// that changes only the `updatedAt` line does not count, so the bump never
// needs a bump of its own. Neither does one that only gives the project its
// icon or its hue: those are for the app drawer and change nothing on the page.
//
// It needs the full history. In a shallow clone every file looks as if it
// changed in the one commit there is, and without git there is nothing to
// read, so it skips instead of failing.

const root = fileURLToPath(new URL('..', import.meta.url))

function git(...args: string[]) {
  return execFileSync('git', args, {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'ignore'],
    // Dates are Sofia dates, as the owner writes them, whatever the time zone
    // of the machine or the commit; a commit at 00:30 never reads as the day
    // before.
    env: { ...process.env, TZ: 'Europe/Sofia' },
  })
}

function fullHistory() {
  try {
    return git('rev-parse', '--is-shallow-repository').trim() === 'false'
  } catch {
    // No git, or not a repository.
    return false
  }
}

const canRead = fullHistory()

const COMMIT = '@@commit '
const notThePage =
  /^[+-]\s*(updatedAt:.*|hue:.*|icon,|import icon from '\.\/icon\.png')?$/

// The Sofia date (YYYY-MM-DD) of the newest commit that
// changed the file in more than those lines; undefined when it was
// never committed.
function lastContentChange(file: string) {
  const log = git(
    'log',
    '--no-merges',
    '--date=format-local:%Y-%m-%d',
    `--format=${COMMIT}%ad`,
    '--patch',
    '--unified=0',
    '--',
    file,
  )
  let date: string | undefined
  for (const line of log.split('\n')) {
    if (line.startsWith(COMMIT)) {
      date = line.slice(COMMIT.length)
      continue
    }
    const changed =
      (line.startsWith('+') || line.startsWith('-')) &&
      !line.startsWith('+++') &&
      !line.startsWith('---')
    if (changed && !notThePage.test(line)) return date
  }
  return undefined
}

describe.skipIf(!canRead)('updatedAt', () => {
  it('is no older than the last commit that changed the project', () => {
    const stale = projects.flatMap((p) => {
      const file = `src/content/projects/${p.slug}/index.ts`
      const changed = lastContentChange(file)
      if (!changed || changed <= p.updatedAt) return []
      return [
        `${file} last changed on ${changed}, but its updatedAt is '${p.updatedAt}'. Set updatedAt: '${changed}'.`,
      ]
    })
    expect(stale, stale.join('\n')).toEqual([])
  })
})
