import { Plate } from '@/components/board/plate'
import { Inline } from '@/components/inline'
import type { Project } from '@/lib/project-schema'

import { coverMeasures } from './cover'
import styles from './project.module.css'

// The cover hangs over the top of the plate, so the plate has to know how
// far, and its words start clear of it.
const underCover = (p: Project) => ({
  className: `${styles.measured} ${styles.plate}`,
  ...coverMeasures(p),
})

// What the thing is for, on a plate: for work of mine the problem it takes
// off your hands, for a client the first half of its История.
export function About({ project: p }: { project: Project }) {
  if (p.story) return <StoryPlate project={p} story={p.story} />
  if (!p.body) return null
  return (
    <Plate aria-labelledby="za-kakvo" {...underCover(p)}>
      <div className={`shell ${styles.aboutGrid}`}>
        <h2 id="za-kakvo" className={styles.heading}>
          {p.owner === 'own' ? 'За какво ти е' : 'За какво е'}
        </h2>
        <p className={styles.lead}>
          <Inline text={p.body.about} />
        </p>
      </div>
    </Plate>
  )
}

function StoryPlate({
  project: p,
  story,
}: {
  project: Project
  story: NonNullable<Project['story']>
}) {
  return (
    <Plate aria-labelledby="zadachata" {...underCover(p)}>
      <div className={`shell ${styles.storyGrid}`}>
        <div className={styles.task}>
          <h2 id="zadachata" className={styles.heading}>
            Задачата
          </h2>
          <p className={styles.lead}>
            <Inline text={story.task} />
          </p>
        </div>
        <div className={styles.done}>
          <h2 id="napravih" className={styles.heading}>
            Какво направих
          </h2>
          <div className={styles.doneGrid}>
            <ul role="list" aria-labelledby="napravih">
              {story.done.map(({ title, text }) => (
                <li key={title}>
                  <h3 className={styles.doneTitle}>{title}</h3>
                  <p>
                    <Inline text={text} />
                  </p>
                </li>
              ))}
            </ul>
            {story.notMine && (
              <div>
                <h3 className={styles.doneTitle}>Не е мое</h3>
                <p>
                  <Inline text={story.notMine} />
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </Plate>
  )
}

// A site people cannot open yet can do nothing for them "сега".
const CAN: Record<Project['status'], string> = {
  live: 'Какво може сега',
  experiment: 'Какво може сега',
  building: 'Какво ще може',
  archived: 'Какво можеше',
}

// The other half of the История, after the screens: what people can do with
// it. Abilities, never results.
export function Abilities({ project: p }: { project: Project }) {
  if (!p.story) return null
  return (
    <section aria-labelledby="mozhe" className={styles.can}>
      <h2 id="mozhe" className={styles.heading}>
        {CAN[p.status]}
      </h2>
      <ul className={styles.canList}>
        {p.story.can.map((text) => (
          <li key={text}>
            <Inline text={text} />
          </li>
        ))}
      </ul>
    </section>
  )
}
