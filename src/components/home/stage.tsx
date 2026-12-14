import { ArrowRight } from '@phosphor-icons/react/dist/ssr'
import Image from 'next/image'

import { StageCover, StageLink } from '@/components/project-card/cover-owner'
import { buttonVariants } from '@/components/ui/button'
import { accent } from '@/lib/accent'
import { domain } from '@/lib/domain'
import { paths } from '@/lib/paths'
import type { Shot } from '@/lib/project-schema'
import type { CoveredProject } from '@/lib/shelves'

import styles from './stage.module.css'

// The stage is about 640px wide on desktop and the column on a phone. A
// phone frame is under half of that.
const WIDE = '(min-width: 1024px) 640px, 92vw'
const SIZES: Record<Shot['frame'], string> = {
  phone: '(min-width: 1024px) 300px, 52vw',
  browser: WIDE,
  bare: WIDE,
}

// A soft wash of the project's hue with its real cover in a frame, and under
// it which project this is and the way to its page. A slide only renders
// once it is about to show, so its image always loads at once; the first one
// is the likely LCP. Pressing "Повече" grows the panel into the cover of
// the project's page (see cover-owner.tsx).
export function Stage({
  project: p,
  high,
}: {
  project: CoveredProject
  high?: boolean
}) {
  const shot = p.cover
  const image = (
    <Image
      src={shot.src}
      alt={shot.alt}
      sizes={SIZES[shot.frame]}
      quality={85}
      loading="eager"
      fetchPriority={high ? 'high' : undefined}
      className={styles.image}
    />
  )

  return (
    <StageCover slug={p.slug}>
      <div className={styles.panel} {...accent(p.hue)}>
        <div className={styles.shot} data-frame={shot.frame}>
          {shot.frame === 'phone' ? (
            <div className={styles.phone}>
              <div className={styles.screen}>{image}</div>
            </div>
          ) : (
            <div className={styles.browser}>
              {shot.frame === 'browser' && (
                <div className={styles.bar} aria-hidden="true">
                  <span className={styles.dots}>
                    <span />
                    <span />
                    <span />
                  </span>
                  {p.links.live && (
                    <span className={styles.url}>{domain(p.links.live)}</span>
                  )}
                </div>
              )}
              {image}
            </div>
          )}
        </div>

        <div className={styles.caption}>
          <p className={styles.what}>
            <span className={styles.name}>онова за {p.za}</span>
            <span className={styles.pitch}>{p.pitch}</span>
          </p>
          {/* The link covers the whole stage, so the screenshot leads to its
            project too. */}
          <StageLink
            slug={p.slug}
            href={paths.project(p.slug)}
            className={`${buttonVariants({ variant: 'secondary' })} ${styles.more}`}
          >
            Повече
            <span className="sr-only"> за онова за {p.za}</span>
            <ArrowRight aria-hidden="true" />
          </StageLink>
        </div>
      </div>
    </StageCover>
  )
}
