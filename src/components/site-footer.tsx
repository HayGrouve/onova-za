import Link from 'next/link'

import { paths } from '@/lib/paths'
import { projects } from '@/lib/projects'
import { site } from '@/lib/site'

import { InLanguage } from './language'
import { NavAkaunt } from './nav-akaunt'
import styles from './site-footer.module.css'

// The site map, on every page: every project by its за-фраза (straight from
// the registry), the sections, the legal pages and how to reach me.
// Google's brand verification checks that the home page links the privacy
// policy, at the same URL as the OAuth consent screen.
export function SiteFooter() {
  return <InLanguage bg={<BulgarianFooter />} en={<EnglishFooter />} />
}

function BulgarianFooter() {
  const { author } = site
  return (
    <footer className={styles.footer}>
      <div className={`shell ${styles.inner}`}>
        <dl className={styles.entry}>
          <dt className={styles.term}>онова за</dt>
          <dd className={styles.meaning}>
            <i>разг.</i> Това, което казваш, когато не помниш името на нещо, но
            знаеш за какво служи.
          </dd>
        </dl>

        <div className={styles.map}>
          <nav aria-labelledby="footer-proekti" className={styles.projects}>
            <h2 id="footer-proekti" className={styles.heading}>
              Онова за
            </h2>
            <ul className={`${styles.list} ${styles.projectList}`}>
              {projects.map((p) => (
                <li key={p.slug}>
                  <Link href={paths.project(p.slug)} className="link-quiet">
                    <span className="sr-only">онова за </span>
                    {p.za}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-labelledby="footer-sayt">
            <h2 id="footer-sayt" className={styles.heading}>
              Сайтът
            </h2>
            <ul className={styles.list}>
              <li>
                <Link href={paths.projects()} className="link-quiet">
                  Всички проекти
                </Link>
              </li>
              <li>
                <Link href={paths.about()} className="link-quiet">
                  За мен
                </Link>
              </li>
              <li>
                <NavAkaunt look="footer" />
              </li>
              <li>
                <Link
                  href={paths.english()}
                  lang="en"
                  hrefLang="en"
                  className="link-quiet"
                >
                  In English
                </Link>
              </li>
            </ul>
          </nav>

          <nav aria-labelledby="footer-pravila">
            <h2 id="footer-pravila" className={styles.heading}>
              Правила
            </h2>
            <ul className={styles.list}>
              <li>
                <Link href={paths.privacy()} className="link-quiet">
                  Поверителност
                </Link>
              </li>
              <li>
                <Link href={paths.terms()} className="link-quiet">
                  Условия
                </Link>
              </li>
              <li>
                <Link href={paths.processing()} className="link-quiet">
                  Обработване на данни
                </Link>
              </li>
            </ul>
          </nav>

          <Contact heading="Връзка" />
        </div>

        <p className={styles.maker}>
          Прави го {author.name} в {author.city}.
        </p>
      </div>
    </footer>
  )
}

// The English page's own footer: the ways to reach me and what else is here.
// The projects are in the page above it.
function EnglishFooter() {
  const { author } = site
  return (
    <footer className={styles.footer}>
      <div className={`shell ${styles.english}`}>
        <Contact heading="Contact" />
        <nav aria-labelledby="footer-bulgarian">
          <h2 id="footer-bulgarian" className={styles.heading}>
            In Bulgarian
          </h2>
          <ul className={styles.list}>
            <li>
              <Link href={paths.home()} hrefLang="bg" className="link-quiet">
                The whole site
              </Link>
            </li>
            <li>
              <Link
                href={paths.projects()}
                hrefLang="bg"
                className="link-quiet"
              >
                All projects
              </Link>
            </li>
            <li>
              <Link href={paths.privacy()} hrefLang="bg" className="link-quiet">
                Privacy
              </Link>
            </li>
          </ul>
        </nav>
        <p className={styles.maker}>
          Made by {author.latinName} in {author.latinCity}.
        </p>
      </div>
    </footer>
  )
}

// Contact first, then profiles: the same order on every page.
function Contact({ heading }: { heading: string }) {
  const { author } = site
  return (
    <div className={styles.contact}>
      <h2 className={styles.heading}>{heading}</h2>
      <ul className={styles.list}>
        <li>
          <a href={`mailto:${author.email}`} className="address link-quiet">
            {author.email}
          </a>
        </li>
        <li>
          <a href={author.profiles.github} className="link-quiet">
            GitHub
          </a>
        </li>
        <li>
          <a href={author.profiles.linkedin} className="link-quiet">
            LinkedIn
          </a>
        </li>
      </ul>
    </div>
  )
}
