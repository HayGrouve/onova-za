import Link from 'next/link'

import { Silhouette } from '@/components/board/silhouette'
import { buttonVariants } from '@/components/ui/button'
import { mailto, siteRequestMailto } from '@/lib/contact'
import type { NewsLine } from '@/lib/news'
import { paths } from '@/lib/paths'
import type { Project } from '@/lib/project-schema'
import { site } from '@/lib/site'

import styles from './closing.module.css'
import home from './home.module.css'
import { WhatsNew } from './whats-new'

// "кейк попсовете, мебелите и детската градина"
const listed = new Intl.ListFormat('bg', { type: 'conjunction' })

// The end of the page, as one: what has changed lately and who makes all
// this on one side, and on the other the last word, as large as the first: a
// shape nobody has named yet, and how to write to me about it. The box
// stands on the footer, painted in the same blue.
export function Closing({
  news,
  clients,
}: {
  news: readonly NewsLine[]
  clients: readonly Project[]
}) {
  const { author } = site
  return (
    <div data-flush="" className={`shell ${styles.closing} ${home.later}`}>
      <WhatsNew news={news} />

      <section aria-labelledby="koy-pravi-tova" className={styles.maker}>
        <h2 id="koy-pravi-tova" className={styles.heading}>
          Кой прави това
        </h2>
        <p>
          {author.name}, от {author.city}. Моите приложения, малки и големи, са
          неща, които сам бих ползвал. Кръщавам ги по работата им, защото така
          ги търсиш.
          {clients.length > 0 && (
            <>
              {' '}
              За клиенти правя сайтове, досега за{' '}
              {listed.format(clients.map((p) => p.za))}.
            </>
          )}
        </p>
        <div className={styles.ways}>
          <Link
            href={paths.about()}
            className={buttonVariants({ variant: 'quiet' })}
          >
            Повече за мен
          </Link>
          {/* A phone's header has no room for this one. */}
          <Link
            href={paths.english()}
            lang="en"
            hrefLang="en"
            className={buttonVariants({ variant: 'quiet' })}
          >
            In English
          </Link>
        </div>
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
