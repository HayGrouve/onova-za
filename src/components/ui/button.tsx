import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from 'cn'
import { Slot } from 'radix-ui'

// The one button system. The look lives in globals.css (.btn and friends),
// so a link, a <button> and a CSS module all get the same block.
//   primary: the one thing to do here.       secondary: the other thing.
//   quiet: an underlined word, for the third. danger: deletes something.
const buttonVariants = cva('btn', {
  variants: {
    variant: {
      primary: 'btn-primary',
      secondary: 'btn-secondary',
      quiet: 'btn-quiet',
      danger: 'btn-danger',
    },
    size: {
      // 44px tall.
      default: '',
      // Looks 36px, takes a 44px touch.
      sm: 'btn-sm',
      // 52px, 60px from a tablet up, in the display face.
      lg: 'btn-lg',
      // A 44px square; give it an aria-label or sr-only text.
      icon: 'btn-icon',
    },
  },
  defaultVariants: {
    variant: 'primary',
    size: 'default',
  },
})

function Button({
  className,
  variant = 'primary',
  size = 'default',
  asChild = false,
  ...props
}: React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : 'button'

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
