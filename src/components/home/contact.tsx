import Link from 'next/link'

import { Silhouette } from '@/components/board/silhouette'
import { buttonVariants } from '@/components/ui/button'
import { mailto, siteRequestMailto } from '@/lib/contact'
import { paths } from '@/lib/paths'
import { site } from '@/lib/site'

import styles from './home.module.css'

// The last word: what I can make for you, how it goes, and one way to ask.
// The box, a shape nobody has named yet, stands on the footer.
export function Contact() {
  return (
    <section
      aria-labelledby="pishi-mi"
      data-flush=""
      className={`shell ${styles.contact}`}
    >
      <h2 id="pishi-mi" className={styles.question}>
        А твоето <span className={styles.phrase}>„онова за“</span> какво
        {'\u00a0'}е?
      </h2>
      <p className={styles.offer}>
        Може да е каталог с бутон за оферта, поръчка, която идва във Viber, или
        сайт, който обновяваш сам. Напиши ми какво трябва да върши, а името ще
        го измислим после.
      </p>
      <p className={styles.how}>
        Докато го правя, отваряш тестовия линк и даваш бележки. Накрая сайтът е
        изцяло твой.
      </p>
      <div className={styles.ask}>
        <a href={siteRequestMailto} className={buttonVariants({ size: 'lg' })}>
          Искам сайт
        </a>
        <a href={mailto} className={`address ${styles.email}`}>
          {site.author.email}
        </a>
        <Link href={paths.about()} className={styles.email}>
          Повече за мен
        </Link>
      </div>
      <Silhouette name="box" className={styles.box} />
    </section>
  )
}
