import type { ReactNode } from 'react'

import { accent } from '@/lib/accent'
import { domain } from '@/lib/domain'

import type { PanelProject } from './types'

// What one Акаунт opens, on /akaunt: every project that uses it, as a strip
// on its own hue with the за-фраза, the address and an "Отвори". (Вход lists
// the same projects as plain rows: there they are only to read.)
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
    <ul className={`grid gap-2 ${className}`}>
      {projects.map((p) => (
        <li
          key={p.slug}
          {...accent(p.hue)}
          className="bg-wash rounded-control flex min-h-16 flex-wrap items-center gap-x-4 gap-y-1 py-2.5 pr-2.5 pl-4 shadow-[inset_0_0_0_1px_var(--wash-edge)]"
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
          {action?.(p)}
        </li>
      ))}
    </ul>
  )
}
