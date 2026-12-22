import * as React from 'react'
import { cn } from 'cn'

// A word that states a fact (.chip in globals.css): "основен". Plain heavy
// text, never a pill. For a project's Статус use <Status>.
function Badge({ className, ...props }: React.ComponentProps<'span'>) {
  return <span data-slot="badge" className={cn('chip', className)} {...props} />
}

export { Badge }
