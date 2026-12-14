import type { ReactNode } from 'react'

import { accent } from '@/lib/accent'
import { domain } from '@/lib/domain'

import type { PanelProject } from './types'

// What one Акаунт opens: every project that uses it, as a strip on its own
// hue with the за-фраза and the address. Вход shows the list so you see
// where the Акаунт works (and marks the project you came from); /akaunt
// gives each strip an "Отвори".
export function AkauntProjects({
  projects,
  current,
  action,
  className = '',
}: {
  projects: readonly PanelProject[]
  // The slug of the project Вход returns you to, when it is one.
  current?: string
  action?: (project: PanelProject) => ReactNode
  className?: string
}) {
  return (
    <ul className={`grid gap-2 ${className}`}>
      {projects.map((p) => {
        const here = p.slug === current
        return (
          <li
            key={p.slug}
            {...accent(p.hue)}
            data-current={here ? '' : undefined}
            className="bg-wash rounded-control flex min-h-16 flex-wrap items-center gap-x-4 gap-y-1 py-2.5 pr-2.5 pl-4 shadow-[inset_0_0_0_1px_var(--wash-edge)] data-current:shadow-[inset_0_0_0_2px_var(--tint)]"
          >
            <div className="min-w-0 flex-1">
              <span className="block leading-none whitespace-nowrap">
                <span className="text-muted-foreground text-sm">онова за</span>{' '}
                <span className="font-display text-[1.75rem] leading-none font-extrabold">
                  {p.za}
                </span>
              </span>
              <span className="text-muted-foreground mt-1 block font-mono text-xs">
                {domain(p.origin)}
              </span>
            </div>
            {here && (
              <span className="chip bg-raised shadow-[inset_0_0_0_1px_var(--hairline-strong)]">
                Отиваш тук
              </span>
            )}
            {action?.(p)}
          </li>
        )
      })}
    </ul>
  )
}
