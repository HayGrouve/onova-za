'use client'

import { useClerk, useUser } from '@clerk/nextjs'
import type { UserResource } from '@clerk/nextjs/types'
import { SignOut } from '@phosphor-icons/react'
import type { Route } from 'next'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react'

import { Button, buttonVariants } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { formatLegalDate, legalNotices, type LegalChange } from '@/lib/legal'
import { paths } from '@/lib/paths'

import { DeleteTab } from './delete-tab'
import { ProfileTab } from './profile-tab'
import { ProjectsTab } from './projects-tab'
import { ReverificationProvider } from './reverification'
import type { PanelProject } from './types'
import { VhodTab } from './vhod-tab'

// The hash is the tab, so a project's "Данни" can link straight to
// /akaunt#iztrivane.
const TABS = [
  { id: 'profil', label: 'Профил' },
  { id: 'vhod', label: 'Вход' },
  { id: 'proekti', label: 'Проекти' },
  { id: 'iztrivane', label: 'Изтриване' },
] as const

type TabId = (typeof TABS)[number]['id']

const isTab = (value: string): value is TabId =>
  TABS.some((t) => t.id === value)

const h2 =
  'font-display text-[clamp(1.75rem,2.5vw,2.25rem)] leading-none font-extrabold'

// The page under the heading: the tabs and Изход in a rail, the open tab in
// a raised card beside it. On a phone the rail's two parts go above and
// below the card.
const LAYOUT =
  'mt-8 grid gap-4 md:grid-cols-[15rem_minmax(0,1fr)] md:grid-rows-[auto_1fr] md:gap-x-8'
const CARD =
  'bg-raised shadow-raised rounded-card min-h-[24rem] p-5 sm:p-7 md:row-span-2 md:p-8'

// How long "Зареждам Акаунта ти." may show before it admits defeat.
const LOAD_TIMEOUT_MS = 10_000

type Props = {
  projects: PanelProject[]
  legalChanges: { privacy: LegalChange[]; terms: LegalChange[] }
}

// Everything below the heading. Clerk decides what shows: a loading line
// while it loads (and a way out if it never does), Вход for someone signed
// out, the panel for someone signed in.
export function AkauntPanel({ projects, legalChanges }: Props) {
  const { isLoaded, isSignedIn, user } = useUser()
  const router = useRouter()
  // Изход and Изтрий Акаунта sign you out on purpose and go to "/" instead
  // of Вход; this is what the page says until they get there. The panel
  // stays up until Clerk reports the sign-out, since a delete may still ask
  // for a fresh code on the way.
  const [leaving, setLeaving] = useState<string | null>(null)

  // Clerk's script can be blocked (an ad blocker, a dead network), and then
  // it never loads. After a while, say so and offer a way on.
  const [stuck, setStuck] = useState(false)

  useEffect(() => {
    if (!isLoaded || isSignedIn || leaving !== null) return
    router.replace(paths.vhod(`${paths.akaunt()}${window.location.hash}`))
  }, [isLoaded, isSignedIn, leaving, router])

  useEffect(() => {
    if (isLoaded) return
    const timer = window.setTimeout(() => setStuck(true), LOAD_TIMEOUT_MS)
    return () => window.clearTimeout(timer)
  }, [isLoaded])

  if (!isLoaded && stuck && leaving === null) {
    return (
      <Frame>
        <div role="alert">
          <p className="font-semibold">Не успях да заредя Акаунта.</p>
          <p className="text-muted-foreground mt-2 max-w-[34rem]">
            Провери връзката си. Ако ползваш блокер на реклами, разреши
            onovaza.com и опитай пак.
          </p>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          <Button onClick={() => window.location.reload()}>Опитай пак</Button>
          <Link
            href={paths.home()}
            className={buttonVariants({ variant: 'secondary' })}
          >
            Към началото
          </Link>
        </div>
      </Frame>
    )
  }

  if (!isLoaded || !isSignedIn) {
    return (
      <Frame>
        <p role="status" className="text-muted-foreground">
          {leaving ??
            (isLoaded ? 'Пращам те към Вход.' : 'Зареждам Акаунта ти.')}
        </p>
      </Frame>
    )
  }

  return (
    <SignedIn
      user={user}
      projects={projects}
      legalChanges={legalChanges}
      leave={setLeaving}
    />
  )
}

// The panel's shape before there is a person to show: the rail as quiet
// blocks, the card with one line saying what is happening.
function Frame({ children }: { children: ReactNode }) {
  return (
    <div className={LAYOUT}>
      <div
        aria-hidden="true"
        className="bg-surface rounded-control grid grid-cols-2 gap-1 p-1 md:grid-cols-1"
      >
        {TABS.map((t) => (
          <span key={t.id} className="min-h-11" />
        ))}
      </div>
      <div className={CARD}>{children}</div>
    </div>
  )
}

const WIDE = '(min-width: 48rem)'

function subscribeWide(onChange: () => void) {
  const query = window.matchMedia(WIDE)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

function SignedIn({
  user,
  projects,
  legalChanges,
  leave,
}: Props & { user: UserResource; leave: (message: string | null) => void }) {
  const { signOut } = useClerk()
  // This only renders in the browser (Clerk is loaded), so reading the hash
  // and the viewport here never mismatches the static HTML.
  const [tab, setTab] = useState<TabId>(() => {
    const hash = window.location.hash.slice(1)
    return isTab(hash) ? hash : 'profil'
  })
  const wide = useSyncExternalStore(
    subscribeWide,
    () => window.matchMedia(WIDE).matches,
    () => true,
  )
  const notices = useMemo(
    () => legalNotices(new Date(), legalChanges),
    [legalChanges],
  )

  const choose = (value: string) => {
    if (!isTab(value)) return
    setTab(value)
    window.history.replaceState(null, '', `#${value}`)
  }

  return (
    <ReverificationProvider>
      {notices.map((n) => (
        <LegalNoticeLine key={`${n.page}-${n.date}`} notice={n} />
      ))}
      <Tabs
        value={tab}
        onValueChange={choose}
        orientation={wide ? 'vertical' : 'horizontal'}
        className={LAYOUT}
      >
        <TabsList
          aria-label="Акаунт"
          className="grid h-auto w-full grid-cols-2 gap-1 md:flex md:flex-col md:items-stretch"
        >
          {TABS.map((t) => (
            <TabsTrigger key={t.id} value={t.id} className="md:justify-start">
              {t.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {TABS.map((t) => (
          <TabsContent key={t.id} value={t.id} className={CARD}>
            <h2 className={`${h2} mb-6`}>{t.label}</h2>
            {t.id === 'profil' && <ProfileTab user={user} />}
            {t.id === 'vhod' && <VhodTab user={user} />}
            {t.id === 'proekti' && <ProjectsTab projects={projects} />}
            {t.id === 'iztrivane' && (
              <DeleteTab
                user={user}
                projects={projects}
                onDeleting={(deleting) =>
                  leave(deleting ? 'Акаунтът ти е изтрит.' : null)
                }
              />
            )}
          </TabsContent>
        ))}
        {/* Изход, with what it does said on it: it is one Акаунт, so you
            leave every project at once. */}
        <section
          aria-labelledby="akaunt-izhod"
          className="rounded-card self-start p-4 shadow-[inset_0_0_0_1px_var(--hairline-strong)] md:col-start-1 md:row-start-2"
        >
          <h2 id="akaunt-izhod" className="font-bold">
            Изход отвсякъде
          </h2>
          <p className="text-muted-foreground mt-1 text-[0.9375rem] leading-normal">
            Акаунтът е един, така че излизаш от всички проекти на онова за
            наведнъж.
          </p>
          <Button
            variant="secondary"
            onClick={() => {
              leave('Излизаш от Акаунта.')
              void signOut({ redirectUrl: paths.home() })
            }}
            className="mt-3 w-full"
          >
            <SignOut weight="bold" aria-hidden="true" />
            Изход
          </Button>
        </section>
      </Tabs>
    </ReverificationProvider>
  )
}

const PAGES = {
  privacy: { name: 'Поверителността', href: paths.privacy() },
  terms: { name: 'Условията', href: paths.terms() },
} as const

// A material change to the legal pages, for 30 days from its date (#31).
function LegalNoticeLine({
  notice,
}: {
  notice: ReturnType<typeof legalNotices>[number]
}) {
  const page = PAGES[notice.page]
  return (
    <aside
      aria-label={`Промяна в ${page.name}`}
      className="bg-surface rounded-card mt-6 max-w-[48rem] p-4 shadow-[inset_0_0_0_1px_var(--hairline-strong)] sm:px-5"
    >
      <p>
        <strong>
          {page.name} се променя{notice.page === 'terms' ? 'т' : ''} от{' '}
          <time dateTime={notice.date}>{formatLegalDate(notice.date)}</time>.
        </strong>{' '}
        {notice.text}{' '}
        <Link
          href={`${page.href}#promeni` as Route}
          prefetch={false}
          className="link-prose font-semibold"
        >
          Виж промените
        </Link>
      </p>
    </aside>
  )
}
