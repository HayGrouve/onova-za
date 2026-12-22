import * as React from 'react'
import { cn } from 'cn'

// A word that states a fact (.chip in globals.css): "основен". Plain heavy
// text, never a pill. A project's Статус is a word
// in its own line (entry in board-item.tsx).
function Badge({ className, ...props }: React.ComponentProps<'span'>) {
  return <span data-slot="badge" className={cn('chip', className)} {...props} />
}

export { Badge }
