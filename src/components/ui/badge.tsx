import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from 'cn'
import { Slot } from 'radix-ui'

// A word in a pill (.chip in globals.css): a type, an owner, a count.
//   neutral: a faint ink fill.   outline: a hairline.
//   wash: the project's hue; put it on or inside a [data-accent] element.
// For a project's Статус use <Status> from components/project-card.
const badgeVariants = cva('chip', {
  variants: {
    variant: {
      neutral: '',
      outline: 'chip-outline',
      wash: 'chip-wash',
    },
  },
  defaultVariants: {
    variant: 'neutral',
  },
})

function Badge({
  className,
  variant = 'neutral',
  asChild = false,
  ...props
}: React.ComponentProps<'span'> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : 'span'

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
