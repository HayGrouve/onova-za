import Link from 'next/link'

import { Hanging } from '@/components/board/hanging'
import { NOUN_EMS } from '@/components/board/noun'
import { CopyAddress } from '@/components/copy-address'
import { buttonVariants } from '@/components/ui/button'
import { type HungProject, kindOf } from '@/lib/board'
import { siteRequestMailto } from '@/lib/contact'
import { phoneCover } from '@/lib/hanging'
import { paths } from '@/lib/paths'
import { site } from '@/lib/site'
import { stretch, widthAt } from '@/lib/stretch'

import styles from './hero.module.css'

// The headline, painted like a sign: every line as wide as the first. The
// long ones are set smaller, never narrower than the headings of the page.
const LINES = ['онова за', 'малките и', 'големите неща']
const NARROWEST = 84

function painted(line: string) {
  const at = Math.max(NARROWEST, stretch(line, NOUN_EMS))
  const size = Math.min(1, NOUN_EMS / widthAt(line, at))
  return {
    fontStretch: `${at}%`,
    fontSize: `${Math.floor(size * 1000) / 1000}em`,
  }
}

// Whose page this is, a welcome, and one thing that shows what "онова за"
// means: a real screen hung on its painted outline.
export function Hero({
  project: p,
  nextId,
}: {
  project?: HungProject
  // The section the second action goes to: where the page goes on.
  nextId: string
}) {
  const phone = p && phoneCover(p)
  return (
    <section
      aria-labelledby="home-title"
      className={`shell ${styles.hero}`}
      data-bare={p ? undefined : ''}
    >
      <div className={styles.copy}>
        <h1 id="home-title" className={styles.title}>
          {LINES.map((line, i) => (
            <span key={line}>
              {i > 0 && ' '}
              <span className={styles.line} style={painted(line)}>
                {line}
              </span>
            </span>
          ))}
        </h1>
        <p className={styles.lede}>
          Аз съм {site.author.name}. А ти си дошъл на правилното място.
        </p>
        <div className={styles.actions}>
          <a
            href={siteRequestMailto}
            className={buttonVariants({ size: 'lg' })}
          >
            Искам сайт
          </a>
          <a
            href={`#${nextId}`}
            className={buttonVariants({ variant: 'quiet', size: 'lg' })}
          >
            Виж проектите
          </a>
          <CopyAddress />
        </div>
      </div>

      {p && (
        <div id="hero-stage" className={styles.example} data-hangs="">
          <div className={styles.stage} data-kind={kindOf(p)}>
            <Hanging
              project={p}
              eager
              phone={phone && { shot: phone, sizes: '34vw' }}
              sizes={
                p.cover.frame === 'phone'
                  ? '(min-width: 64rem) 19vw, (min-width: 40rem) 22vw, 34vw'
                  : '(min-width: 64rem) 34vw, (min-width: 40rem) 36vw, 56vw'
              }
            />
          </div>
          <Link href={paths.project(p.slug)} className={styles.caption}>
            онова за {p.za}
          </Link>
        </div>
      )}
    </section>
  )
}
