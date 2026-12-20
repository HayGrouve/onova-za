import { EnvelopeSimple } from '@phosphor-icons/react/dist/ssr'
import Link from 'next/link'

import { Name } from '@/components/inline'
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
          Аз, <Name>{site.author.name}</Name>, от {site.author.city}. Правя
          малки неща в мрежата, които сам бих ползвал.
          {onlyOwn && ' Всичко тук е мое.'}
        </p>
      </div>
      <p className={styles.links}>
        <Link href={paths.about()} className={buttonVariants()}>
          Повече за мен
        </Link>
        {/* "Пиши ми" opens a letter to me, here and on /za-men. */}
        <a
          href={`mailto:${site.author.email}`}
          className={buttonVariants({ variant: 'secondary' })}
        >
          <EnvelopeSimple weight="bold" aria-hidden="true" />
          Пиши ми
        </a>
      </p>
    </section>
  )
}
