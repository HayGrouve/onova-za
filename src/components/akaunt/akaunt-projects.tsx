import type { ReactNode } from 'react'

import { domain } from '@/lib/domain'

import type { PanelProject } from './types'

// What one Акаунт opens, on /akaunt: every project that uses it, by
// its Контур, with the за-фраза, the address and an "Отвори". (On Вход
// the same shapes are only to look at.)
export function AkauntProjects({
  projects,
  action,
  className = '',
}: {
  projects: readonly PanelProject[]
  action?: (project: PanelProject) => ReactNode
  className?: string
}) {
  return (
    <ul className={`grid gap-5 ${className}`}>
      {projects.map((p) => (
        <li
          key={p.slug}
          className="flex flex-wrap items-center gap-x-3 gap-y-1 sm:gap-x-4"
        >
          <div className="grid w-14 place-items-center text-[light-dark(var(--board),#1d5a86)] sm:w-20 [&_svg]:h-11 sm:[&_svg]:h-14">
            {p.shape}
          </div>
          <div className="min-w-0 flex-1">
            <span className="block leading-none whitespace-nowrap">
              <span className="text-muted-foreground block text-sm sm:inline">
                онова за
              </span>{' '}
              <span className="font-display text-[1.25rem] leading-none font-extrabold">
                {p.za}
              </span>
            </span>
            <span className="text-muted-foreground address mt-1 block text-sm">
              {domain(p.origin)}
            </span>
          </div>
          {action?.(p)}
        </li>
      ))}
    </ul>
  )
}
