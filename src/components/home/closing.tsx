import Link from 'next/link'

import { Silhouette } from '@/components/board/silhouette'
import { buttonVariants } from '@/components/ui/button'
import { mailto, siteRequestMailto } from '@/lib/contact'
import type { NewsLine } from '@/lib/news'
import { paths } from '@/lib/paths'
import { site } from '@/lib/site'

import styles from './closing.module.css'
import { WhatsNew } from './whats-new'

// The end of the page, as one: what has changed lately and who makes all
// this on one side, and on the other the last word, as large as the first: a
// shape nobody has named yet, and how to write to me about it. The box
// stands on the footer, painted in the same blue.
export function Closing({ news }: { news: readonly NewsLine[] }) {
  const { author } = site
  return (
    <div data-flush="" className={`shell ${styles.closing}`}>
      <WhatsNew news={news} />

      <section aria-labelledby="koy-pravi-tova" className={styles.maker}>
        <h2 id="koy-pravi-tova" className={styles.heading}>
          Кой прави това
        </h2>
        <p>
          {author.name}, от {author.city}. Моите приложения са малки неща, които
          сам бих ползвал. Кръщавам ги по работата им, защото така ги търсиш.
        </p>
        <Link
          href={paths.about()}
          className={buttonVariants({ variant: 'quiet' })}
        >
          Повече за мен
        </Link>
      </section>

      <section aria-labelledby="pishi-mi" className={styles.contact}>
        <h2 id="pishi-mi" className={styles.question}>
          А твоето онова за какво е?
        </h2>
        <p>Напиши ми какво трябва да върши. Името ще го измислим после.</p>
        <div className={styles.actions}>
          <a
            href={siteRequestMailto}
            className={buttonVariants({ size: 'lg' })}
          >
            Искам сайт
          </a>
          <a href={mailto} className={`address ${styles.email}`}>
            {author.email}
          </a>
        </div>
        <Silhouette name="box" className={styles.box} />
      </section>
    </div>
  )
}
