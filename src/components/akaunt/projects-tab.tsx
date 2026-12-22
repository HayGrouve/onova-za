import { buttonVariants } from '@/components/ui/button'

import { AkauntProjects } from './akaunt-projects'
import type { PanelProject } from './types'

// A plain list of what the Акаунт reaches, not a personal dashboard (#19).
export function ProjectsTab({ projects }: { projects: PanelProject[] }) {
  if (projects.length === 0) {
    return (
      <p className="max-w-[60ch]">
        Още нито един проект не ползва Акаунта. Когато някой започне, ще го
        видиш тук.
      </p>
    )
  }
  return (
    <div className="flex max-w-[40rem] flex-col gap-5">
      <p>Един Акаунт ти отваря всички тези проекти.</p>
      <AkauntProjects
        projects={projects}
        action={(p) => (
          <a
            href={p.origin}
            className={buttonVariants({ variant: 'secondary', size: 'sm' })}
          >
            Отвори<span className="sr-only"> онова за {p.za}</span>
          </a>
        )}
      />
      <p className="text-muted-foreground text-[0.9375rem] leading-normal">
        Данните си в един проект изтриваш от неговите настройки, в „Данни“.
        Акаунтът ти остава.
      </p>
    </div>
  )
}
