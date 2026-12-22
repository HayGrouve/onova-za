import { Hanging } from '@/components/board/hanging'
import { NOUN_EMS, nounStyle } from '@/components/board/noun'
import { Silhouette } from '@/components/board/silhouette'
import { buttonVariants } from '@/components/ui/button'
import { type HungProject, kindOf } from '@/lib/board'
import { siteRequestMailto } from '@/lib/contact'
import { phoneCover } from '@/lib/hanging'
import { paths } from '@/lib/paths'
import { site } from '@/lib/site'
import { stretch } from '@/lib/stretch'

import styles from './hero.module.css'
import { HungNoun, Rack, Stage, StageProvider } from './stage'

// "онова за" and a blank. The blank holds a painted outline instead of a
// word: the shape is there, the name is not. The first project's screen
// drops onto it once, its noun springs into the line, and after that the
// board waits for you to hang another.
export function Hero({
  items,
  appsId,
}: {
  items: readonly HungProject[]
  appsId: string
}) {
  return (
    <section aria-labelledby="home-title">
      <StageProvider slugs={items.map((p) => p.slug)}>
        <div className={`shell ${styles.hero}`}>
          <div className={styles.copy}>
            {/* The noun is drawn by CSS: the heading's text, read aloud or
                extracted, is always "онова за малките и големите неща". */}
            <h1 id="home-title" className={styles.title}>
              <span
                className={styles.phrase}
                style={{ fontStretch: `${stretch('онова за', NOUN_EMS)}%` }}
              >
                онова за
              </span>{' '}
              <span className={styles.blank} aria-hidden="true">
                <HungNoun
                  words={items.map((p) => ({
                    za: p.za,
                    style: nounStyle(p.za),
                  }))}
                />
              </span>
              <span className="sr-only">малките и големите неща</span>
            </h1>
            <p className={styles.lede}>
              Аз съм {site.author.name}, от {site.author.city}. Правя малки и
              големи приложения и сайтове по поръчка.
            </p>
            <div className={styles.actions}>
              <a
                href={siteRequestMailto}
                className={buttonVariants({ size: 'lg' })}
              >
                Искам сайт
              </a>
              <a
                href={`#${appsId}`}
                className={buttonVariants({ variant: 'quiet', size: 'lg' })}
              >
                Виж приложенията
              </a>
            </div>
          </div>

          <Stage
            items={items.map((p) => {
              const phone = phoneCover(p)
              return {
                slug: p.slug,
                za: p.za,
                kind: kindOf(p),
                kindOnPhone: kindOf({ cover: phone ?? p.cover }),
                href: paths.project(p.slug),
                hanging: (
                  <Hanging
                    project={p}
                    role="stage"
                    eager
                    phone={phone && { shot: phone, sizes: '27vw' }}
                    sizes={
                      p.cover.frame === 'phone'
                        ? '(min-width: 64rem) 20vw, (min-width: 40rem) 22vw, 34vw'
                        : '(min-width: 64rem) 40vw, (min-width: 40rem) 39vw, 56vw'
                    }
                  />
                ),
              }
            })}
          />
          <Rack
            items={items.map((p) => ({
              slug: p.slug,
              za: p.za,
              shape: <Silhouette name={p.silhouette} />,
            }))}
          />
        </div>
      </StageProvider>
    </section>
  )
}
