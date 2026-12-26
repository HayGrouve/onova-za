import { STATUSES } from '@/content/taxonomy'
import { nameAddsSomething, nameIsClient } from '@/lib/project-facts'
import type { Project } from '@/lib/project-schema'

import styles from './board-item.module.css'
import { FlatScreen } from './flat-screen'
import { Noun } from './noun'
import { ProjectActions } from './project-actions'
import { Silhouette } from './silhouette'

// Words a stranger needs before pressing "Отвори": that it is not simply
// working, whether it asks for an Акаунт, or needs a computer.
function entry(p: Project) {
  if (p.status !== 'live') return `${STATUSES[p.status].label}.`
  if (p.owner === 'client') return undefined
  if (p.akaunt) return 'С Акаунт.'
  if (p.type === 'desktop') return 'За компютъра.'
  return 'Без Вход.'
}

// A project on the Табло: one picture, its noun, what it does and the ways on.
// The one way to show a project in a list. It is an <li>, so it goes into a
// <ul>, and every item of a list looks the same.
//
// The picture is one of two, never both: its painted shape, or with
// `screenSizes` its real screenshot, for a list that is about what the work
// looks like. A screenshot stands on a page once.
export function BoardItem({
  project: p,
  screenSizes,
}: {
  project: Project
  // The width of the screenshot, for the browser to pick a file.
  screenSizes?: string
}) {
  const note = entry(p)
  // The client by name, or the product's own name when it has one.
  const name = p.client?.name ?? (nameAddsSomething(p) ? p.name : undefined)
  return (
    <li
      // The way back from its page leads here (/#slug), so its screen lands
      // where you can see it.
      id={p.slug}
      className={styles.item}
      data-picture={screenSizes ? 'screen' : 'shape'}
    >
      {screenSizes ? (
        <FlatScreen project={p} sizes={screenSizes} />
      ) : (
        <Silhouette name={p.silhouette} className={styles.shape} />
      )}
      <div className={styles.text}>
        <h3>
          <span className="sr-only">онова за </span>
          <Noun za={p.za} className={styles.noun} />
        </h3>
        {name && (
          <p className={styles.name}>
            {p.client && !nameIsClient(p) ? `${p.name}, ${name}` : name}
          </p>
        )}
        <p className={styles.pitch}>
          {p.pitch}
          {note && (
            <>
              {' '}
              <span className={styles.note}>{note}</span>
            </>
          )}
        </p>
        <ProjectActions project={p} />
      </div>
    </li>
  )
}
