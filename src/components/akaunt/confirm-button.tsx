'use client'

import { useEffect, useRef, useState, type ComponentProps } from 'react'

import { Button } from '@/components/ui/button'

// A button that asks once, in place: what pressing it means, then a red
// "yes" and "Откажи". Focus starts on Откажи, so a double Enter never does
// anything; Escape cancels and focus goes back to the button.
export function ConfirmButton({
  ask,
  yes,
  label,
  consequence,
  disabled,
  onConfirm,
  groupClassName = '',
  ...button
}: {
  // What the button says, and what the red one does.
  ask: string
  yes: string
  // The full name, when `ask` alone does not say what it is about.
  label?: string
  consequence: string
  disabled: boolean
  onConfirm: () => void
  groupClassName?: string
} & Pick<ComponentProps<typeof Button>, 'variant' | 'size' | 'className'>) {
  const [asking, setAsking] = useState(false)
  const askRef = useRef<HTMLButtonElement>(null)
  const cancelRef = useRef<HTMLButtonElement>(null)
  const refocus = useRef(false)

  useEffect(() => {
    if (asking) cancelRef.current?.focus()
    else if (refocus.current) {
      refocus.current = false
      askRef.current?.focus()
    }
  }, [asking])

  const cancel = () => {
    refocus.current = true
    setAsking(false)
  }

  if (!asking) {
    return (
      <Button
        ref={askRef}
        disabled={disabled}
        aria-label={label}
        onClick={() => setAsking(true)}
        {...button}
      >
        {ask}
      </Button>
    )
  }

  return (
    <div
      role="group"
      aria-label={label ?? ask}
      className={`flex basis-full flex-wrap items-center gap-2 ${groupClassName}`}
      onKeyDown={(e) => {
        if (e.key === 'Escape') cancel()
      }}
    >
      <p className="w-full text-[0.9375rem] font-semibold">{consequence}</p>
      <Button
        variant="danger"
        size="sm"
        disabled={disabled}
        onClick={() => {
          setAsking(false)
          onConfirm()
        }}
      >
        {yes}
      </Button>
      <Button ref={cancelRef} variant="quiet" size="sm" onClick={cancel}>
        Откажи
      </Button>
    </div>
  )
}
