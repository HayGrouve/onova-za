import Link from 'next/link'

import { buttonVariants } from '@/components/ui/button'
import { paths } from '@/lib/paths'
import { site } from '@/lib/site'

import styles from './closing.module.css'

const TITLE_ID = 'koy-pravi-tova'

// The last thing on the page: who makes all this, and how to reach him. The
// footer right under it explains the name, so this does not.
export function Closing({ onlyOwn }: { onlyOwn: boolean }) {
  return (
    <section className={`shell ${styles.closing}`} aria-labelledby={TITLE_ID}>
      <div className={styles.text}>
        <h2 id={TITLE_ID} className={styles.title}>
          Кой прави това?
        </h2>
        <p className={styles.maker}>
          Аз, {site.author.name}, уеб разработчик от {site.author.city}.
          {onlyOwn && ' Всичко тук е мое.'}
        </p>
      </div>
      <p className={styles.links}>
        <Link href={paths.about()} className={buttonVariants()}>
          Повече за мен
        </Link>
        <Link
          href={paths.contact()}
          className={buttonVariants({ variant: 'secondary' })}
        >
          Пиши ми
        </Link>
      </p>
    </section>
  )
}
