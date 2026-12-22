import Link from 'next/link'

import { Silhouette } from '@/components/board/silhouette'
import { buttonVariants } from '@/components/ui/button'
import { mailto, siteRequestMailto } from '@/lib/contact'
import { paths } from '@/lib/paths'
import { site } from '@/lib/site'

import styles from './home.module.css'

// Who makes all this, and the last word: a shape nobody has named yet, and
// how to write to me about it. The box stands on the footer, painted in the
// same blue.
export function Closing() {
  const { author } = site
  return (
    <div data-flush="" className={`shell ${styles.closing}`}>
      <section aria-labelledby="koy-pravi-tova" className={styles.maker}>
        <h2 id="koy-pravi-tova" className={styles.subheading}>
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
        <h2 id="pishi-mi" className={styles.heading}>
          А твоето онова за какво е?
        </h2>
        <p>Напиши ми какво трябва да върши. Името ще го измислим после.</p>
        <div className={styles.contactActions}>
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
      </section>

      <Silhouette name="box" className={styles.box} />
    </div>
  )
}
