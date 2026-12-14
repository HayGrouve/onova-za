import { buttonVariants } from '@/components/ui/button'
import type { CoveredProject } from '@/lib/shelves'

import styles from './hero.module.css'
import { PauseOnHover, Rotator, RotatorTabs, Slide, Word } from './rotator'
import { Stage } from './stage'

// Each word under the stage is a tab and each screen its panel.
const tabId = (slug: string) => `hero-tab-${slug}`
const panelId = (slug: string) => `hero-panel-${slug}`

// "онова за ___": the blank turns through the projects and the stage beside
// it shows each one's real screen, with the way to that project under it.
export function Hero({
  items,
  shelvesId,
}: {
  items: readonly CoveredProject[]
  shelvesId: string
}) {
  return (
    <section aria-labelledby="home-title">
      <Rotator
        hues={items.map((p) => p.hue)}
        className={`shell ${styles.grid}`}
      >
        <div className={styles.copy}>
          {/* The turning word is decoration, drawn by CSS: the heading's
              text, read aloud or extracted, is always "онова за малките
              полезни неща". */}
          <h1 id="home-title" className={styles.title}>
            <span className={styles.phrase}>онова за</span>{' '}
            <span className={styles.blank} aria-hidden="true">
              {items.map((p, i) => (
                <Word
                  key={p.slug}
                  index={i}
                  word={p.za}
                  className={styles.word}
                />
              ))}
            </span>
            <span className="sr-only">малките полезни неща</span>
          </h1>
          <p className={styles.lede}>
            Малки приложения и сайтове. Всяко е за едно нещо и се казва по това,
            за което е.
          </p>
          <div className={styles.actions}>
            <a
              href={`#${shelvesId}`}
              className={buttonVariants({ size: 'lg' })}
            >
              Разгледай проектите
            </a>
          </div>
        </div>

        {items.length > 0 && (
          <div className={styles.stageColumn}>
            {/* Only the showing slide is visible, so only its screenshot, its
                alt text and its link are exposed to assistive tech. */}
            <PauseOnHover className={styles.stage}>
              {items.map((p, i) => (
                <Slide
                  key={p.slug}
                  index={i}
                  id={panelId(p.slug)}
                  labelledBy={tabId(p.slug)}
                  className={styles.slide}
                >
                  <Stage project={p} high={i === 0} />
                </Slide>
              ))}
            </PauseOnHover>
            <RotatorTabs
              items={items.map((p) => ({
                slug: p.slug,
                za: p.za,
                id: tabId(p.slug),
                panelId: panelId(p.slug),
              }))}
            />
          </div>
        )}
      </Rotator>
    </section>
  )
}
