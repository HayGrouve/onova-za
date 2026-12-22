import type { ComponentPropsWithoutRef } from 'react'

import { cn } from '@/lib/utils'

// Табелка: a calm sheet on the Табло for long text and for forms. Few and
// large, never a grid of small ones. Inside it every colour name means the
// plate's own (globals.css, [data-plate]), so text, buttons and fields need
// nothing special.
//
// A <section> across the whole page by default: put a `shell` inside it.
export function Plate({
  as: Tag = 'section',
  className,
  ...props
}: ComponentPropsWithoutRef<'section'> & { as?: 'section' | 'main' | 'div' }) {
  return (
    <Tag
      data-plate=""
      className={cn('bg-background flow-root', className)}
      {...props}
    />
  )
}
