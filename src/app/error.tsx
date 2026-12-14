'use client'

import Link from 'next/link'

import { Button, buttonVariants } from '@/components/ui/button'
import { paths } from '@/lib/paths'

// What a page shows when it throws. `retry` asks for the page again, and
// the two links are the ways out if it keeps failing.
export default function ErrorPage({
  retry,
}: {
  error: Error & { digest?: string }
  retry: () => void
}) {
  return (
    <main
      id="main"
      className="shell pt-[clamp(2rem,5vw,3.5rem)] pb-[clamp(3rem,7vw,5rem)]"
    >
      <title>Нещо се счупи | онова за</title>
      <h1 className="font-display text-[clamp(3rem,7vw,5.5rem)] leading-[0.95] font-extrabold tracking-[-0.01em]">
        Нещо се счупи.
      </h1>
      <p className="mt-4 max-w-[34rem] text-lg">
        Страницата не се зареди както трябва. Опитай пак след малко.
      </p>
      <div className="mt-7 flex flex-wrap gap-2">
        <Button size="lg" onClick={() => retry()}>
          Опитай пак
        </Button>
        <Link
          href={paths.home()}
          className={buttonVariants({ variant: 'secondary', size: 'lg' })}
        >
          Към началото
        </Link>
        <Link
          href={paths.projects()}
          className={buttonVariants({ variant: 'quiet', size: 'lg' })}
        >
          Всички проекти
        </Link>
      </div>
    </main>
  )
}
