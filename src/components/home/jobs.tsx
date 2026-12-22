import Link from 'next/link'

import { Plate } from '@/components/board/plate'
import { Silhouette } from '@/components/board/silhouette'
import { buttonVariants } from '@/components/ui/button'
import { mailto, siteRequestMailto } from '@/lib/contact'
import { paths } from '@/lib/paths'
import { getProject } from '@/lib/projects'
import { site } from '@/lib/site'

import styles from './home.module.css'

// What I can make, taken from what I have made: each job names the project
// that proves it. A job whose project is gone from the registry goes too.
const JOBS = [
  {
    proof: 'a-el-key',
    title: 'Каталог с бутон за оферта',
    text: 'Подреждаш какво правиш, със снимки и по категории. Човек харесва нещо и пита за цената направо от страницата му.',
  },
  {
    proof: 'pops-and-love',
    title: 'Поръчка, която идва във Viber',
    text: 'Човек избира сам и вижда цената, а при теб идва готовата поръчка.',
  },
  {
    proof: 'ilindenche',
    title: 'Сайт, който обновяваш сам',
    text: 'Майсторът на мебели може сам да качи нов проект. В детската градина менюто и новините ще ги сменя екипът.',
  },
]

export function Jobs() {
  const jobs = JOBS.flatMap((job) => {
    const project = getProject(job.proof)
    return project ? [{ ...job, project }] : []
  })
  return (
    <Plate
      aria-labelledby="kakvo-moga"
      className={`${styles.plate} ${styles.later}`}
    >
      <div className={`shell ${styles.jobsGrid}`}>
        <h2 id="kakvo-moga" className={styles.heading}>
          Какво мога да направя за теб
        </h2>
        <ul className={styles.jobs}>
          {jobs.map(({ project: p, title, text }) => (
            <li key={p.slug} className={styles.job}>
              <Silhouette name={p.silhouette} className={styles.jobShape} />
              <div>
                <h3 className={styles.jobTitle}>{title}</h3>
                <p className={styles.jobText}>{text}</p>
                <Link href={paths.project(p.slug)} className={styles.proof}>
                  Виж онова за {p.za}
                </Link>
              </div>
            </li>
          ))}
        </ul>
        <div className={styles.how}>
          <h3 className={styles.jobTitle}>Как става</h3>
          <p>
            Пишеш ми какво ти трябва и за кого е. Казвам ти какво мога да
            направя и какво не. Докато го правя, отваряш го на линк и казваш
            какво да сменя. Накрая сайтът е твой.
          </p>
          <div className={styles.ask}>
            <a
              href={siteRequestMailto}
              className={buttonVariants({ size: 'lg' })}
            >
              Искам сайт
            </a>
            <a href={mailto} className={`address ${styles.email}`}>
              {site.author.email}
            </a>
          </div>
        </div>
      </div>
    </Plate>
  )
}
