import Link from 'next/link'

import { paths } from '@/lib/paths'
import { projects } from '@/lib/projects'
import { site } from '@/lib/site'

import { NavAkaunt } from './nav-akaunt'
import styles from './site-footer.module.css'

// The site map, on every page: every project by its за-фраза (straight from
// the registry), the sections, the legal pages and how to reach me.
// Google's brand verification checks that the home page links the privacy
// policy, at the same URL as the OAuth consent screen.
export function SiteFooter() {
  const { author } = site
  return (
    <footer className={styles.footer}>
      <div className={`shell ${styles.inner}`}>
        <dl className={styles.entry}>
          <dt className={styles.term}>онова за</dt>
          <dd className={styles.meaning}>
            <i>разг.</i> Каквото казваш, когато не помниш как се казва нещо, но
            знаеш за какво е.
          </dd>
        </dl>

        <div className={styles.map}>
          <nav aria-labelledby="footer-proekti" className={styles.projects}>
            <h2 id="footer-proekti" className={styles.heading}>
              Проекти
            </h2>
            <ul className={`${styles.list} ${styles.projectList}`}>
              {projects.map((p) => (
                <li key={p.slug}>
                  <Link
                    href={paths.project(p.slug)}
                    className="link-quiet"
                    // The phrase and the noun sit in separate boxes, which
                    // screen readers otherwise run together.
                    aria-label={`онова за ${p.za}`}
                  >
                    <span>
                      <span className={styles.phrase}>онова за</span> {p.za}
                    </span>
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

          {/* Contact first, then profiles: the same order on every page. */}
          <div className={styles.contact}>
            <h2 className={styles.heading}>Връзка</h2>
            <ul className={styles.list}>
              <li>
                <a
                  href={`mailto:${author.email}`}
                  className={`link-quiet ${styles.address}`}
                >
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
        </div>

        <p className={styles.maker}>
          {author.name}, уеб разработчик, {author.city}
        </p>
      </div>
    </footer>
  )
}
