import type { Metadata } from 'next'
import Link from 'next/link'

import styles from '@/components/about/about.module.css'
import { Entry } from '@/components/about/entry'
import { PaintedName } from '@/components/about/painted-name'
import { Proof } from '@/components/about/proof'
import { Plate } from '@/components/board/plate'
import { Silhouette } from '@/components/board/silhouette'
import { JsonLd } from '@/components/json-ld'
import { buttonVariants } from '@/components/ui/button'
import { STATUSES } from '@/content/taxonomy'
import { mailto, siteRequestMailto } from '@/lib/contact'
import { paths } from '@/lib/paths'
import type { Project } from '@/lib/project-schema'
import { clientProjects, projects } from '@/lib/projects'
import { pageMeta, profileGraph } from '@/lib/seo'
import { site } from '@/lib/site'

export const metadata: Metadata = pageMeta({
  path: paths.about(),
  title: `За мен: ${site.author.name}, уеб разработчик`,
  ownImage: true,
  description:
    'Цветомир Цеков, уеб разработчик от София. Правя сайтове по поръчка и собствени приложения. Как работя и защо проектите ми се казват „онова за“.',
})

// The newest project update doubles as the page's own "last modified".
const lastUpdate =
  projects
    .map((p) => p.updatedAt)
    .sort()
    .at(-1) ?? '2026-10-05'

// The client work comes from the registry: the first one hangs beside the
// name, the rest beside what I say about them.
const [first, ...rest] = clientProjects

export default function AboutPage() {
  const { author } = site
  return (
    <main id="main" data-flush="" className="overflow-x-clip">
      <JsonLd data={profileGraph(lastUpdate)} />

      <div className={`shell ${styles.intro}`}>
        <header className={styles.who}>
          <PaintedName name={author.name} />
          <p className={styles.role}>
            {author.role} от {author.city}.
          </p>
          <p className={styles.lede}>
            Правя сайтове по поръчка, а покрай тях и собствени приложения,
            каквито сам бих ползвал.
          </p>
          <div className={styles.actions}>
            <a
              href={siteRequestMailto}
              className={buttonVariants({ size: 'lg' })}
            >
              Искам сайт
            </a>
            <Link
              href={paths.english()}
              lang="en"
              hrefLang="en"
              className={buttonVariants({ variant: 'quiet', size: 'lg' })}
            >
              In English
            </Link>
          </div>
        </header>

        {first && (
          <Proof
            as="div"
            project={first}
            eager
            sizes="(min-width: 90rem) 520px, (min-width: 40rem) 37vw, 66vw"
            className={styles.lead}
          >
            <ClientWords project={first} />
          </Proof>
        )}

        <section aria-labelledby="za-klienti" className={styles.clients}>
          <div className={styles.clientsText}>
            <h2 id="za-klienti" className={styles.heading}>
              Сайт, който върши работа
            </h2>
            <p>
              Винаги започвам с въпроса какво трябва да могат да направят хората
              на сайта ти: да си подредят поръчка, да поискат оферта или да
              намерят нужната бланка. Структурата и визията се градят около
              това.
            </p>
          </div>
          <ul className={styles.proofs}>
            {rest.map((p) => (
              <Proof
                key={p.slug}
                project={p}
                sizes="(min-width: 90rem) 340px, (min-width: 64rem) 24vw, (min-width: 40rem) 32vw, 45vw"
              >
                <ClientWords project={p} />
              </Proof>
            ))}
          </ul>
        </section>
      </div>

      <Entry
        id="zashto"
        title="Защо „онова за“"
        usage={<i>разг.</i>}
        meaning="Това, което казваш, когато не помниш името на нещо, но знаеш за какво служи."
        example="„Дай ми онова за отваряне на бутилки.“"
        after={
          <ul className={styles.rack}>
            {projects.map((p) => (
              <li key={p.slug}>
                <Link href={paths.project(p.slug)}>
                  <Silhouette name={p.silhouette} />
                  <span>
                    <span className="sr-only">онова за </span>
                    {p.za}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        }
      >
        <p>
          Приех израза буквално: вместо да измислям помпозни имена, кръщавам
          всеки проект по работата, която върши.
        </p>
      </Entry>

      <Plate as="div" className={styles.plate}>
        <div className={`shell ${styles.how}`}>
          <section aria-labelledby="kak-rabotya" className={styles.howText}>
            <h2 id="kak-rabotya" className={styles.heading}>
              Как работя
            </h2>
            <div>
              <h3>Когато правя сайт за теб</h3>
              <p>
                Общуваш директно с мен от първия имейл до пускането на сайта,
                като още в началото казвам честно какво мога да поема и какво
                не. Докато работя по него, следиш напредъка на работен линк и
                коригираме в движение. Накрая сайтът е твой, а ако искаш сам да
                обновяваш новини и снимки, мога да го подготвя и за това.
              </p>
            </div>
            <div>
              <h3>Когато правя нещо мое</h3>
              <p>
                Всяко от собствените ми приложения решава една конкретна задача,
                без да се опитва да прави всичко. В тях няма реклами, няма
                проследяващи бисквитки и не продавам данните ти. Където е нужен
                Вход, един Акаунт важи за всички.
              </p>
            </div>
          </section>

          <section aria-labelledby="pishi-mi" className={styles.contact}>
            <h2 id="pishi-mi" className={styles.heading}>
              Пиши ми
            </h2>
            <p>
              Разкажи ми накратко какъв сайт ти трябва и за кого е. Ако още
              нямаш ясен план или име, не е проблем.
            </p>
            <a
              href={siteRequestMailto}
              className={buttonVariants({ size: 'lg' })}
            >
              Искам сайт
            </a>
            {/* Contact first, then profiles: the footer's order. */}
            <ul className={styles.ways}>
              <li>
                <a href={mailto} className="address">
                  {author.email}
                </a>
              </li>
              <li>
                <a href={author.profiles.github}>GitHub</a>
              </li>
              <li>
                <a href={author.profiles.linkedin}>LinkedIn</a>
              </li>
            </ul>
          </section>
        </div>
      </Plate>
    </main>
  )
}

function ClientWords({ project: p }: { project: Project }) {
  return (
    <>
      <p className={styles.client}>{p.client?.name}</p>
      <p>
        {p.pitch}
        {p.status !== 'live' && <strong> {STATUSES[p.status].label}.</strong>}
      </p>
      <Link href={paths.project(p.slug)} className={styles.more}>
        Виж онова за {p.za}
      </Link>
    </>
  )
}
