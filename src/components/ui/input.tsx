import * as React from 'react'
import { cn } from 'cn'

// A text field: 48px tall, the control radius, on the raised surface, with
// an edge you can see (--control-line). The look is .field in globals.css.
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
