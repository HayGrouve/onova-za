'use client'

import { useClerk, useUser } from '@clerk/nextjs'
import type { UserResource } from '@clerk/nextjs/types'
import { SignOut } from '@phosphor-icons/react'
import { useRouter } from 'next/navigation'
import {
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react'

import { Plate } from '@/components/board/plate'
import sheet from '@/components/board/sheet.module.css'
import { ClerkStuck, useClerkStuck } from '@/components/clerk-stuck'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { paths } from '@/lib/paths'

import styles from './akaunt-panel.module.css'
import { DeleteTab } from './delete-tab'
import { OtherDevices } from './other-devices'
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

// The page under the heading: the tabs and Изход on the board, the open tab
// on the plate beside them. On a phone the tabs stand on the plate and Изход
// comes after it.
const LAYOUT = `${sheet.page} ${styles.page}`

const listed = new Intl.ListFormat('bg', { type: 'conjunction' })

type Props = { projects: PanelProject[] }

// Everything below the heading. Clerk decides what shows: a loading line
// while it loads (and a way out if it never does), Вход for someone signed
// out, the panel for someone signed in.
export function AkauntPanel({ projects }: Props) {
  const { isLoaded, isSignedIn, user } = useUser()
  const router = useRouter()
  // Изход and Изтрий Акаунта sign you out on purpose and go to "/" instead
  // of Вход; this is what the page says until they get there. The panel
  // stays up until Clerk reports the sign-out, since a delete may still ask
  // for a fresh code on the way.
  const [leaving, setLeaving] = useState<string | null>(null)

  // Clerk may never load; after a while, say so and offer a way on.
  const stuck = useClerkStuck(isLoaded)

  useEffect(() => {
    if (!isLoaded || isSignedIn || leaving !== null) return
    router.replace(paths.vhod(`${paths.akaunt()}${window.location.hash}`))
  }, [isLoaded, isSignedIn, leaving, router])

  if (stuck && leaving === null) {
    return (
      <Frame>
        <ClerkStuck what="Акаунта" />
      </Frame>
    )
  }

  if (!isLoaded || !isSignedIn) {
    return (
      <Frame>
        {/* Without JavaScript nothing is on its way, so it does not say so. */}
        <noscript>
          <p>
            Акаунтът работи с JavaScript. Включи го в браузъра си и презареди
            страницата.
          </p>
        </noscript>
        <p role="status" className="text-muted-foreground noscript:hidden">
          {leaving ??
            (isLoaded ? 'Пращам те към Вход.' : 'Зареждам Акаунта ти.')}
        </p>
      </Frame>
    )
  }

  return <SignedIn user={user} projects={projects} leave={setLeaving} />
}

// The panel's shape before there is a person to show: the tabs with no words
// on them, the plate with one line saying what is happening.
function Frame({ children }: { children: ReactNode }) {
  return (
    <div className={LAYOUT}>
      <div aria-hidden="true" className={styles.tabs}>
        {TABS.map((t) => (
          <span key={t.id} className={styles.tab} />
        ))}
      </div>
      <Plate as="div" className={`${sheet.sheet} ${styles.sheet}`}>
        {children}
      </Plate>
    </div>
  )
}

// As in the stylesheet.
const WIDE = '(min-width: 64rem)'

function subscribeWide(onChange: () => void) {
  const query = window.matchMedia(WIDE)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

function SignedIn({
  user,
  projects,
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

  const keepCopies = projects.filter((p) => p.keepsCopy).map((p) => p.za)

  const choose = (value: string) => {
    if (!isTab(value)) return
    setTab(value)
    window.history.replaceState(null, '', `#${value}`)
  }

  return (
    <ReverificationProvider>
      <Tabs
        value={tab}
        onValueChange={choose}
        orientation={wide ? 'vertical' : 'horizontal'}
        className={LAYOUT}
      >
        <TabsList aria-label="Акаунт" className={styles.tabs}>
          {TABS.map((t) => (
            <TabsTrigger key={t.id} value={t.id} className={styles.tab}>
              {t.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {TABS.map((t) => (
          <TabsContent
            key={t.id}
            value={t.id}
            data-plate=""
            className={`bg-background ${sheet.sheet} ${styles.sheet}`}
          >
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
            leave every project at once, but only in this browser. */}
        <section aria-labelledby="akaunt-izhod" className={styles.leave}>
          <h2 id="akaunt-izhod" className="font-bold">
            Изход
          </h2>
          <p className="mt-1 leading-snug">
            Излизаш от всички проекти наведнъж, но само в този браузър.
          </p>
          {/* Each project is on an address of its own, so nothing here can
              reach what it keeps in the browser. Leaving one leaves them all,
              so the way to wipe several is to open each one after it. */}
          {keepCopies.length > 0 && (
            <p className="mt-2 leading-snug">
              Онова за {listed.format(keepCopies)} пазят по нещо и в самия
              браузър. На чуждо устройство отвори всяко от тях по веднъж след
              Изход, докато имаш интернет: тогава се изтрива.
            </p>
          )}
          {projects.map(
            (p) =>
              p.staysInBrowser && (
                <p key={p.slug} className="mt-2 leading-snug">
                  {p.staysInBrowser}
                </p>
              ),
          )}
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
          <h3 className="mt-6 font-bold">Влязъл си и другаде?</h3>
          <p className="mt-1 leading-snug">
            Ако си загубил телефон или си влизал от чужд компютър, оттук можеш
            да излезеш от останалите устройства.
          </p>
          <OtherDevices />
        </section>
      </Tabs>
    </ReverificationProvider>
  )
}
