'use client'

import { HandleSSOCallback, useAuth, useSignIn, useSignUp } from '@clerk/nextjs'
import type { Route } from 'next'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  Suspense,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react'

import { ClerkStuck, useClerkStuck } from '@/components/clerk-stuck'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { accent } from '@/lib/accent'
import { akauntOrigin, usesAkaunt } from '@/lib/akaunt-origin'
import { CLERK_FALLBACK, clerkCodes, clerkMessage } from '@/lib/clerk-errors'
import { domain } from '@/lib/domain'
import { googleReturn } from '@/lib/google-return'
import { paths } from '@/lib/paths'
import {
  queryFromHash,
  returnTo,
  staysHere,
  type ReturnTo,
  type VhodProject,
} from '@/lib/vhod'

import { GoogleMark } from './google-mark'

// Вход (#47): email first, Google second, and beside the form the projects
// one Акаунт opens. Our own form on Clerk's hooks, so every word is ours. A
// new email creates the Акаунт in the same step (signUpIfMissing, then a
// transfer to sign-up).

// Marks the return from Google on Вход itself, so Вход needs no second page.
const SSO_PARAM = 'google'

const GOOGLE_FAILED =
  'Не успях да те вкарам с Google. Опитай пак или влез с имейл.'

// A project as Вход shows it: what the redirect needs, plus its hue.
type ShownProject = VhodProject & { hue: number }

// What is in flight, so the button you pressed says so.
type Doing = 'code' | 'verify' | 'resend' | 'google'

// What focus can return to after an error.
const EMAIL_ID = 'vhod-email'
const CODE_ID = 'vhod-code'
const GOOGLE_ID = 'vhod-google'
type FocusId = typeof EMAIL_ID | typeof CODE_ID | typeof GOOGLE_ID

// `projects` are the ones marked with the Акаунт, from the server.
export function VhodForm({ projects }: { projects: readonly ShownProject[] }) {
  // The query exists only in the browser; the prerendered HTML is the form
  // with nowhere to return, which is what most visits see anyway.
  return (
    <Suspense fallback={<Vhod projects={projects} raw={null} sso={false} />}>
      <LiveVhod projects={projects} />
    </Suspense>
  )
}

function LiveVhod({ projects }: { projects: readonly ShownProject[] }) {
  const params = useSearchParams()
  // The apps' redirectToSignIn lands here as `/vhod#/?redirect_url=…`: move
  // it to the query, which useSearchParams follows.
  useEffect(() => {
    const { pathname, search, hash } = window.location
    const query = queryFromHash(search, hash)
    if (query) window.history.replaceState(null, '', `${pathname}${query}`)
  }, [])
  return (
    <Vhod
      projects={projects}
      raw={params.get('redirect_url')}
      sso={params.get(SSO_PARAM) === '1'}
    />
  )
}

type Step = 'email' | 'code' | 'google' | 'done'

function Vhod({
  projects,
  raw,
  sso,
}: {
  projects: readonly ShownProject[]
  raw: string | null
  sso: boolean
}) {
  const router = useRouter()
  const { isLoaded, isSignedIn } = useAuth()
  const { signIn, fetchStatus: signInStatus } = useSignIn()
  const { signUp, fetchStatus: signUpStatus } = useSignUp()

  const target = returnTo(
    raw,
    typeof window === 'undefined' ? 'https://onovaza.com' : location.origin,
    projects,
  )

  const [step, setStep] = useState<Step>(sso ? 'google' : 'email')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [doing, setDoing] = useState<Doing | null>(null)
  const leaving = useRef(false)
  // Clerk may never load (a blocker, a dead network): after a while the form
  // makes way for the same hint and way on as the Акаунт.
  const stuck = useClerkStuck(isLoaded)
  const busy =
    doing !== null || signInStatus === 'fetching' || signUpStatus === 'fetching'

  // The button you pressed is disabled while Вход works, and a disabled
  // button drops focus to the page. So whatever ends a try says where focus
  // goes next: an error to the field it is about, a Google error back to
  // the Google button. It moves after the render that shows the result,
  // once that control is there and enabled.
  const focusNext = useRef<FocusId | null>(null)
  const [, setFocusAsked] = useState(0)
  useEffect(() => {
    const el = focusNext.current && document.getElementById(focusNext.current)
    if (!el || el.matches(':disabled')) return
    focusNext.current = null
    el.focus()
  })
  const focusOn = (id: FocusId) => {
    focusNext.current = id
    // The same error twice changes nothing else, so always ask for a render.
    setFocusAsked((n) => n + 1)
  }
  const fail = (text: string, focus: FocusId) => {
    setError(text)
    focusOn(focus)
  }

  // The project Вход returns you to, with its hue, when it is one.
  const destination = projects.find((p) => p.slug === target.project?.slug)

  const during = async (what: Doing, work: () => Promise<unknown>) => {
    setDoing(what)
    try {
      await work()
    } finally {
      setDoing(null)
    }
  }

  // Вход never stays behind in the history: Back from where it sends you
  // goes to the page you came from, not to a form you are done with.
  const go = (href: string) => {
    leaving.current = true
    setStep('done')
    if (/^https?:/.test(href)) window.location.replace(href)
    // returnTo() already refuses `//host`; this keeps it out of the router
    // whatever Clerk's decorateUrl hands back.
    else if (staysHere(href, location.origin)) router.replace(href as Route)
    else router.replace(paths.akaunt())
  }

  // Already signed in: straight on, no form. The return from Google handles
  // its own session below.
  const goOn = useEffectEvent(() => {
    if (!sso && !leaving.current) go(target.href)
  })
  useEffect(() => {
    if (isLoaded && isSignedIn) goOn()
  }, [isLoaded, isSignedIn])

  // The browser can bring this page back from memory just as you left it,
  // still "on the way". A fresh load knows whether you are in.
  const restored = useEffectEvent((persisted: boolean) => {
    if (persisted && (step === 'done' || doing === 'google')) {
      window.location.reload()
    }
  })
  useEffect(() => {
    const onPageShow = (e: PageTransitionEvent) => restored(e.persisted)
    window.addEventListener('pageshow', onPageShow)
    return () => window.removeEventListener('pageshow', onPageShow)
  }, [])

  // Clerk may wrap the URL to refresh its cookie first (Safari).
  const navigate = ({
    decorateUrl,
  }: {
    decorateUrl: (url: string) => string
  }) => go(decorateUrl(target.href))

  const finished = ({ error }: { error: unknown }) => {
    if (!error) return
    leaving.current = false
    setStep((s) => (s === 'done' ? 'code' : s))
    fail(clerkMessage(error, 'vhod'), CODE_ID)
  }

  const notReady = (focus: FocusId) => {
    if (isLoaded) return false
    fail('Входът още зарежда. Опитай пак след малко.', focus)
    return true
  }

  // An empty field is answered here, before anything is sent: nothing is in
  // flight, so no button goes grey and Clerk is not asked what it would only
  // call a fault.
  const sendCode = (e: FormEvent) => {
    e.preventDefault()
    setNotice(null)
    if (!email.trim()) return fail('Напиши имейла си.', EMAIL_ID)
    void during('code', createAndSend)
  }

  const createAndSend = async () => {
    setError(null)
    if (notReady(EMAIL_ID)) return
    const created = await signIn.create({
      identifier: email.trim(),
      signUpIfMissing: true,
    })
    if (created.error)
      return fail(clerkMessage(created.error, 'vhod'), EMAIL_ID)
    const sent = await signIn.emailCode.sendCode()
    if (sent.error) return fail(clerkMessage(sent.error, 'vhod'), EMAIL_ID)
    setCode('')
    setStep('code')
  }

  const resend = () =>
    during('resend', async () => {
      setError(null)
      setNotice(null)
      if (notReady(CODE_ID)) return
      const { error } = await signIn.emailCode.sendCode()
      if (error) return fail(clerkMessage(error, 'vhod'), CODE_ID)
      setCode('')
      setNotice('Пратих ти нов код.')
      // The new code goes in the same field.
      focusOn(CODE_ID)
    })

  const verify = (e: FormEvent) => {
    e.preventDefault()
    setNotice(null)
    if (!code) return fail('Напиши кода от писмото.', CODE_ID)
    if (code.length !== 6) return fail('Кодът е 6 цифри. Виж писмото.', CODE_ID)
    void during('verify', checkCode)
  }

  const checkCode = async () => {
    setError(null)
    if (notReady(CODE_ID)) return
    const { error } = await signIn.emailCode.verifyCode({ code })
    if (error) {
      if (clerkCodes(error).includes('sign_up_if_missing_transfer')) {
        return createAkaunt()
      }
      return fail(clerkMessage(error, 'vhod'), CODE_ID)
    }
    if (signIn.status === 'complete') {
      leaving.current = true
      return finished(await signIn.finalize({ navigate }))
    }
    fail(CLERK_FALLBACK, CODE_ID)
  }

  // The email is new and verified: the same step creates the Акаунт.
  const createAkaunt = async () => {
    const { error } = await signUp.create({ transfer: true })
    if (error) return fail(clerkMessage(error, 'vhod'), CODE_ID)
    if (signUp.status === 'complete') {
      leaving.current = true
      return finished(await signUp.finalize({ navigate }))
    }
    // Clerk's bot check (its own modal) was closed or failed. The code is
    // spent by now, so start again from the email.
    if (signUp.missingFields.includes('protect_check')) {
      setStep('email')
      return fail(
        'Не успях да потвърдя, че си човек. Прати си нов код и опитай пак.',
        EMAIL_ID,
      )
    }
    fail(CLERK_FALLBACK, CODE_ID)
  }

  // Clerk goes on with a sign-in that is already open, and one opened with an
  // email code never leads to Google. So Google starts from a new one, which
  // Clerk hands over with the next render.
  const blank = useRef<((fresh: typeof signIn) => void) | null>(null)
  useEffect(() => {
    if (!blank.current || signIn.id) return
    blank.current(signIn)
    blank.current = null
  })
  const newSignIn = async () => {
    if (!signIn.id) return signIn
    const handed = new Promise<typeof signIn>((resolve) => {
      blank.current = resolve
    })
    await signIn.reset()
    return handed
  }

  const google = async () => {
    setError(null)
    setNotice(null)
    if (notReady(GOOGLE_ID)) return
    // Stays set on success: the browser is on its way to Google.
    setDoing('google')
    const fresh = await newSignIn()
    const { error } = await fresh.sso({
      strategy: 'oauth_google',
      // Back on Вход either way: signed in, it sends you on; with a new
      // Google account, HandleSSOCallback creates the Акаунт first.
      redirectUrl: paths.vhod(raw ?? undefined),
      redirectCallbackUrl: vhodWith(raw, { [SSO_PARAM]: '1' }),
    })
    const { externalVerificationRedirectURL } = fresh.firstFactorVerification
    if (!error && externalVerificationRedirectURL) return
    setDoing(null)
    fail(clerkMessage(error, 'vhod', GOOGLE_FAILED), GOOGLE_ID)
  }

  const googleFailed = (text = GOOGLE_FAILED) => {
    if (leaving.current) return
    if (isSignedIn) return go(target.href)
    setStep('email')
    fail(text, GOOGLE_ID)
    router.replace(paths.vhod(raw ?? undefined))
  }

  const googleBack = () => {
    const result = googleReturn(Boolean(isSignedIn), signIn, signUp)
    if (result.then === 'go on') go(target.href)
    if (result.then === 'form') {
      googleFailed(clerkMessage(result.error, 'vhod', GOOGLE_FAILED))
    }
  }

  const changeEmail = () => {
    setError(null)
    setNotice(null)
    setCode('')
    setStep('email')
    // "Друг имейл" leaves with the code step.
    focusOn(EMAIL_ID)
  }

  const shown = projects.filter(usesAkaunt).map((p) => ({
    slug: p.slug,
    za: p.za,
    hue: p.hue,
    origin: akauntOrigin(p),
  }))

  return (
    <div className="grid gap-x-20 gap-y-14 pt-[clamp(2rem,5vw,3.5rem)] lg:grid-cols-2">
      <div className="w-full max-w-[30rem]">
        <h1 className="font-display text-[clamp(3rem,6vw,4.5rem)] leading-[0.95] font-extrabold tracking-[-0.01em]">
          Кой си?
        </h1>
        {(destination || (step === 'email' && !stuck)) && (
          <p className="mt-4 text-lg">
            {destination && (
              <>
                Влез, за да продължиш към{' '}
                <strong
                  {...accent(destination.hue)}
                  className="font-bold whitespace-nowrap underline decoration-(--fill) decoration-[3px] underline-offset-[5px]"
                >
                  онова за {destination.za}
                </strong>
                .{' '}
              </>
            )}
            {step === 'email' &&
              !stuck &&
              'Напиши имейла си и ще ти пратя код.'}
          </p>
        )}

        <div className="mt-8">
          {stuck && <ClerkStuck what="Входа" />}
          {!stuck && step === 'email' && (
            <>
              <EmailStep
                email={email}
                setEmail={setEmail}
                onSubmit={sendCode}
                busy={busy}
                sending={doing === 'code'}
                error={error}
              />
              <p
                aria-hidden="true"
                className="text-muted-foreground before:bg-border after:bg-border my-5 flex items-center gap-4 text-sm before:h-px before:flex-1 after:h-px after:flex-1"
              >
                или
              </p>
              <Button
                id={GOOGLE_ID}
                type="button"
                variant="secondary"
                size="lg"
                onClick={google}
                disabled={busy}
                className={`w-full ${GOOGLE}`}
              >
                <GoogleMark className="size-5" />
                {doing === 'google' ? 'Отварям Google…' : 'Продължи с Google'}
              </Button>
            </>
          )}
          {!stuck && step === 'code' && (
            <CodeStep
              email={email.trim()}
              code={code}
              setCode={setCode}
              onSubmit={verify}
              onChangeEmail={changeEmail}
              onResend={resend}
              busy={busy}
              doing={doing}
              error={error}
              notice={notice}
            />
          )}
          {!stuck && step === 'google' && (
            <GoogleReturn
              ready={isLoaded}
              onReady={googleBack}
              onFail={() => googleFailed()}
            >
              <HandleSSOCallback
                navigateToApp={navigate}
                navigateToSignIn={() => googleFailed()}
                navigateToSignUp={() => googleFailed()}
              />
            </GoogleReturn>
          )}
          {step === 'done' && <Done target={target} />}
        </div>

        <p className="text-muted-foreground mt-8 text-sm">
          Като продължиш, приемаш{' '}
          <Link href={paths.terms()} className="text-foreground link-prose">
            Условията
          </Link>
          . Как пазя данните ти:{' '}
          <Link href={paths.privacy()} className="text-foreground link-prose">
            Поверителност
          </Link>
          .
        </p>
      </div>

      {shown.length > 0 && (
        <aside
          aria-labelledby="vhod-akaunt"
          className="rounded-card lg:rounded-panel self-start bg-[color-mix(in_oklab,var(--surface)_70%,var(--background))] p-5 shadow-[inset_0_0_0_1px_var(--hairline)] sm:p-7"
        >
          <h2
            id="vhod-akaunt"
            className="font-display text-[clamp(1.75rem,3vw,2.25rem)] leading-none font-extrabold"
          >
            С един Акаунт влизаш в
          </h2>
          {/* Rows to read, not cards to press: the one thing to do on this
              page is sign in. */}
          <ul className="mt-4 divide-y divide-(--hairline-strong)">
            {shown.map((p) => (
              <li
                key={p.slug}
                {...accent(p.hue)}
                className="flex flex-wrap items-center gap-x-3 gap-y-1 py-3"
              >
                <span
                  aria-hidden="true"
                  className="bg-fill size-2.5 flex-none rounded-full"
                />
                <span className="leading-none whitespace-nowrap">
                  <span className="text-muted-foreground text-sm">
                    онова за
                  </span>{' '}
                  <span className="font-display text-[1.625rem] leading-none font-extrabold">
                    {p.za}
                  </span>
                </span>
                {p.slug === destination?.slug && (
                  <span className="chip chip-wash">Отиваш тук</span>
                )}
                {/* On a phone the address goes under the name, on every
                    row alike; with room it ends the line. */}
                <span className="text-muted-foreground basis-full pl-[1.375rem] font-mono text-xs sm:ml-auto sm:basis-auto sm:pl-0">
                  {domain(p.origin)}
                </span>
              </li>
            ))}
          </ul>
          <p className="text-muted-foreground mt-5 text-[0.9375rem] leading-normal">
            Всеки проект пази своите данни отделно. С един Изход излизаш от
            всички.
          </p>
        </aside>
      )}
    </div>
  )
}

function EmailStep({
  email,
  setEmail,
  onSubmit,
  busy,
  sending,
  error,
}: {
  email: string
  setEmail: (email: string) => void
  onSubmit: (e: FormEvent) => void
  busy: boolean
  sending: boolean
  error: string | null
}) {
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-2" noValidate>
      <label htmlFor={EMAIL_ID} className="font-semibold">
        Имейл
      </label>
      <Input
        id={EMAIL_ID}
        type="email"
        name="email"
        autoComplete="email"
        inputMode="email"
        spellCheck={false}
        required
        placeholder="ti@primer.bg"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? 'vhod-error vhod-hint' : 'vhod-hint'}
        className={FIELD}
      />
      <ErrorLine error={error} />
      <p id="vhod-hint" className="text-muted-foreground text-sm">
        Ако имейлът е нов, правя ти Акаунт в същата стъпка.
      </p>
      <Button
        type="submit"
        disabled={busy}
        aria-busy={sending || undefined}
        size="lg"
        className="mt-3 w-full"
      >
        {sending ? 'Пращам кода…' : 'Изпрати ми код'}
      </Button>
      {/* Clerk puts its bot check here when the instance asks for one. */}
      <div id="clerk-captcha" />
    </form>
  )
}

function CodeStep({
  email,
  code,
  setCode,
  onSubmit,
  onChangeEmail,
  onResend,
  busy,
  doing,
  error,
  notice,
}: {
  email: string
  code: string
  setCode: (code: string) => void
  onSubmit: (e: FormEvent) => void
  onChangeEmail: () => void
  onResend: () => void
  busy: boolean
  doing: Doing | null
  error: string | null
  notice: string | null
}) {
  const input = useRef<HTMLInputElement>(null)
  // The code field replaces the email field, so focus moves with it.
  useEffect(() => input.current?.focus(), [])

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-2" noValidate>
      {/* The email stays in sight, with a way to change it, so nobody types
          it twice (WCAG 3.3.7). */}
      <div className="rounded-control bg-surface mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2 pr-2 pl-4">
        <p className="min-w-0 py-1.5">
          Пратих 6 цифри на{' '}
          <strong className="[overflow-wrap:anywhere] hyphens-manual">
            {email}
          </strong>
          .
        </p>
        <Button
          type="button"
          variant="quiet"
          size="sm"
          onClick={onChangeEmail}
          className="-ml-3 sm:ml-0"
        >
          Друг имейл
        </Button>
      </div>
      <label htmlFor={CODE_ID} className="font-semibold">
        Код
      </label>
      <Input
        ref={input}
        id={CODE_ID}
        name="code"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]{6}"
        maxLength={6}
        required
        value={code}
        onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? 'vhod-error vhod-hint' : 'vhod-hint'}
        className={`${FIELD} text-center font-mono text-2xl tracking-[0.4em]`}
      />
      <ErrorLine error={error} />
      <p id="vhod-hint" className="text-muted-foreground text-sm">
        Писмото е на английски, от онова за. Кодът важи 10 минути. Ако го няма,
        виж и в Спам.
      </p>
      <Button
        type="submit"
        disabled={busy}
        aria-busy={doing === 'verify' || undefined}
        size="lg"
        className="mt-3 w-full"
      >
        {doing === 'verify' ? 'Влизаш…' : 'Влез'}
      </Button>
      <div className="flex flex-wrap items-center gap-x-3">
        <Button
          type="button"
          variant="quiet"
          size="sm"
          onClick={onResend}
          disabled={busy}
          className="-ml-3"
        >
          {doing === 'resend' ? 'Пращам нов код…' : 'Прати нов код'}
        </Button>
        <p role="status" className="text-sm font-semibold empty:hidden">
          {notice}
        </p>
      </div>
    </form>
  )
}

// As tall as the button under it, from a tablet up (see .btn-lg).
const FIELD = 'md:min-h-13'

// Google's own button colours, as its branding rules give them for a light
// and a dark page (developers.google.com/identity/branding-guidelines): the
// fill, a 1px edge and the text. The shape, size and type stay ours. It is
// the one button that is not on the tokens.
const GOOGLE =
  'bg-[light-dark(#fff,#131314)] text-[light-dark(#1f1f1f,#e3e3e3)] shadow-[inset_0_0_0_1px_light-dark(#747775,#8e918f)] hover:bg-[light-dark(#f2f2f2,#1f2021)]'

function ErrorLine({ error }: { error: string | null }) {
  return (
    <p
      id="vhod-error"
      role="alert"
      className="text-destructive text-[0.9375rem] font-semibold empty:hidden"
    >
      {error}
    </p>
  )
}

// Back from Google. Clerk finishes the sign-in, or creates the Акаунт when
// the Google account is new; if nothing happens, the form comes back with an
// error. A refusal Clerk reports brings it back at once (`googleReturn`).
function GoogleReturn({
  ready,
  onReady,
  onFail,
  children,
}: {
  ready: boolean
  onReady: () => void
  onFail: () => void
  children: ReactNode
}) {
  const handlers = useRef({ onReady, onFail })
  useEffect(() => {
    handlers.current = { onReady, onFail }
  })
  // Once, as soon as Clerk knows what came back: after that its callback may
  // be at work, and what it holds changes underway.
  const told = useRef(false)
  useEffect(() => {
    if (!ready || told.current) return
    told.current = true
    handlers.current.onReady()
  }, [ready])
  useEffect(() => {
    const timer = setTimeout(() => handlers.current.onFail(), 15_000)
    return () => clearTimeout(timer)
  }, [])
  return (
    <>
      <p role="status" className={STATUS}>
        Влизаш с Google…
      </p>
      {children}
    </>
  )
}

function Done({ target }: { target: ReturnTo }) {
  const where = target.project
    ? `Връщам те в онова за ${target.project.za}…`
    : target.fallback
      ? 'Отварям Акаунта ти…'
      : 'Връщам те обратно…'
  return (
    <p role="status" className={STATUS}>
      Готово. {where}
    </p>
  )
}

// What Вход says while it works, where the form was.
const STATUS = 'rounded-control bg-surface px-4 py-3.5 text-lg font-semibold'

// Вход's own URL with the same redirect_url and extra query.
function vhodWith(raw: string | null, extra: Record<string, string>) {
  const query = new URLSearchParams(extra)
  if (raw) query.set('redirect_url', raw)
  return `${paths.vhod()}?${query}`
}
