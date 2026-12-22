import * as React from 'react'
import { cn } from 'cn'

// A text field: 52px tall, a plate wherever it stands, with an edge you can
// see. The look is .field in globals.css.
function Input({ className, type, ...props }: React.ComponentProps<'input'>) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn('field', className)}
      {...props}
    />
  )
}

export { Input }
