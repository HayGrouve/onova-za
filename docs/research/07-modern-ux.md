# 07 Modern UX and UI for онова за

Researched 2026-12-14 for the UX refresh. Builds on `01-makers-and-ia.md` (IA, discovery thresholds, card anatomy) and `03-visual.md` (type, paint chart, motion contract); neither is repeated here. No app code changed.

Method: every exemplar was fetched live; six were also captured in headless Chrome 154 at 390x844 and 1280 or 1440 wide. Browser support comes from MDN's browser-compat-data JSON (main branch, fetched today), not from memory. Bulgarian hyphenation was tested in a real render. Anything that is my judgement rather than a cited finding is marked **(judgement)**.

## 0. Where onovaza.com stands today (observed 2026-12-14)

1. Header: wordmark plus Проекти, За мен, Вход/Акаунт, always visible, no hamburger, swaps Вход to Акаунт without layout shift. Already right; keep.
2. Project page on a 390x844 phone: the only primary CTA ("Отвори приложението") starts about 890 px down, under the cover, so it sits **below the first screen**. Status, type and domain are not shown in the header block on mobile.
3. Two card languages: homepage shelves use rounded cards with screenshots and pill buttons; "Още онова за..." on project pages uses full-width bevelled labels with no screenshot. The `--radius` token is 0.125rem, yet pills and roughly 12 px card corners are also in use, so three radii coexist.
4. Footer: author line, Поверителност, Условия, GitHub, LinkedIn, email. It has no navigation (Проекти, За мен, Вход/Акаунт) and no link to /obrabotvane-na-danni.
5. /vhod: says the Акаунт "работи във всички проекти на онова за" but never shows which ones. Google is a text link with a monochrome Phosphor "G".
6. No `hyphens` anywhere in `src`; headings do not use `text-wrap: balance`; the header is not sticky (fine).

## 1. Exemplars

| Site | What to take | What to avoid |
|---|---|---|
| Sindre Sorhus, app page ([sindresorhus.com/mailway](https://sindresorhus.com/mailway)) | Icon, name, one-line job, two-line pitch, then **one CTA directly under the pitch**, with price and requirements as small print under it, then pill links (Tips, FAQ, Scripting, Support). The whole decision fits the first screen. | The [/apps](https://sindresorhus.com/apps) index (64 apps) sends every category filter to a separate page; its search did not load without JS in my fetch. |
| Rogue Amoeba ([rogueamoeba.com](https://rogueamoeba.com/), [Airfoil](https://rogueamoeba.com/airfoil/mac/)) | Card = icon, name, short tagline, and three verbs (Learn, Download, Purchase). Product page: CTA pair in the hero, **repeated at the end** ("Get Airfoil") with version and release notes; bare screenshots with bold captions that open larger; a footer "Site Directory" with per-product links. | On a 390 px phone the five nav items wrap into a two-row blue band that covers a promo banner. Dated chrome. |
| ONCE by 37signals ([once.com](https://www.once.com/)) | Whole-card links, product name plus version badge plus one plain sentence, set very large. Proof that a tiny suite needs no nav at all. | No screenshots on the index; the product story leans on video. |
| Things, Cultured Code ([culturedcode.com/things](https://culturedcode.com/things/)) | Four-item nav, a calm hero, a "Get Things" block per platform with requirement and price. | The CTA block sits after the feature section, and the screenshots are one composite collage of four devices. |
| Proton ([proton.me](https://proton.me/)) | The clearest "one account" copy: "One account for all Proton services." Each product gets name, one line, a "Get it for free" action and an "Explore" link. The [sign-in page](https://account.proton.me/login) shows a row of product icons under the form, so you see what this one account opens. | Mega menu of about 15 products and a hamburger on mobile. |
| Kagi ([kagi.com](https://kagi.com/)) | Closest structural twin: one account, products on subdomains (Assistant, Translate, News, Maps). "Sign up for free" and "Sign in" at the right end of the header. | Several product links open new tabs; the homepage never says the account is shared. |
| Ente ([ente.com](https://ente.com/)) | Three products, each its own section with logo, short tagline, a "Download" button and a phone preview, plus a "toys" row for small side projects. A good model for big apps versus small things. | The page does not say whether one account covers Photos, Auth and Locker. |
| Readwise ([readwise.io](https://readwise.io/)) | Header is just the products (Books, Highlights, Reader) plus "Sign in"; sign-up and sign-in share one modal with the same two methods. | Never says that Reader and Readwise share the account. |
| Hundred Rabbits ([100r.co](https://100r.co/site/home.html)) | Two people, dozens of tools: a dated monthly log on the home page keeps the hub feeling alive; per-project pages carry dated anchors. | Identity scatters across external sub-sites (grimgrains.com, kokorobot.ca and more). |
| Emil Kowalski ([emilkowal.ski](https://emilkowal.ski/)) | Four plain sections (Today, Projects, Writing, More), one line per entry. Restraint as a style. | A course promo banner sits above the person's identity. |

Pattern across all ten: the strongest pages put **name, job and one action in the first screen**, use real UI, repeat the action at the end, and keep the header to a handful of words. None of the good ones use glass, bento grids or gradient blobs.

## 2. Navigation for a small site with an account

**Header.** NN/G: a visible navigation bar is the best fit for sites with few options, more than 5 items are hard to fit at a good touch size, and the hamburger suits "content-heavy, browse-mostly" sites ([mobile navigation patterns, 2015](https://www.nngroup.com/articles/mobile-navigation-patterns/); hidden-nav figures already in 01). Three words plus a wordmark fit 360 px. Put the account slot last on the right, as Proton, Kagi and Readwise all do.

**Signed-in state.** Keep the word ("Акаунт"), add the person's initial in a small disc so the state is visible at a glance **(judgement)**. Do not add a dropdown for two actions; Изход lives on /akaunt, where its scope can be explained.

**Sticky header: no.** NN/G says sticky headers must "truly serve a purpose", be small and opaque, and that translucent headers hurt readability ([Sticky headers, 2021](https://www.nngroup.com/articles/sticky-headers/)). Pages here are short, and the header is one scroll away. The one sticky element worth having is a mobile CTA bar on project pages (section 3).

**Breadcrumbs vs back link.** NN/G: breadcrumbs are for deep hierarchies, flat sites of one or two levels can skip them, the current page is plain text, trails must not wrap on mobile, and showing only the last level or two is fine on mobile ([Breadcrumbs, reviewed 2026-09](https://www.nngroup.com/articles/breadcrumbs/)). The site is two levels deep, so: keep `BreadcrumbList` JSON-LD, show the full trail on desktop, and on phones collapse it to one back link "← Проекти" with a 24 px or larger hit area.

**Command palette.** Not at 7 projects. A palette is an accelerator for people who already know the site ([Superhuman on command palettes](https://blog.superhuman.com/how-to-build-a-remarkable-command-palette/)). A visible field beats a hidden shortcut: switching a search link to a box raised search use 91 percent ([NN/G, 2001](https://www.nngroup.com/articles/search-visible-and-simple/)). Keep 01's thresholds: chips at 15+, visible search plus `/` and Ctrl/Cmd+K at 30+.

**Footer as navigation.** NN/G lists utility links (contact, privacy, terms) for every site, a "doormat" that repeats the main nav, and says a full sitemap footer is fine up to about 25 pages ([Footers, 2019](https://www.nngroup.com/articles/footers/)). The hub has under 20 pages, so the footer can be the whole map: every project by за-phrase, Проекти, За мен, Вход/Акаунт, the three legal pages, contact. Rogue Amoeba's "Site Directory" is the model. WCAG 3.2.6 Consistent Help asks that contact details sit in the same relative order on every page ([Understanding 3.2.6](https://www.w3.org/WAI/WCAG22/Understanding/consistent-help.html)); one footer component does that for free.

**Outbound links.** NN/G: open links in the same tab by default; new tabs only for side-by-side tasks, and if you do, say so with text and an icon ([2020](https://www.nngroup.com/articles/new-browser-windows-and-tabs/)). "Отвори" into `smetkata.onovaza.com` should stay in the same tab with a ↗ icon and the domain visible.

## 3. Project page anatomy that leads to "open the app"

1. **First screen, 360x640 phone included:** за-phrase as H1 (name inside it), one-line pitch, **the primary CTA**, then a quiet facts line (Статус, Вид, domain). This is Sindre Sorhus's order and Rogue Amoeba's hero.
2. **Cover after the CTA, not before.** The cover is proof; the CTA is the job.
3. **За какво ти е**, then 2 to 4 captioned screens, then a repeated CTA block with the domain and "работи с Акаунт" or "без Вход", then "Още онова за...".
4. **Sticky CTA on mobile, carefully.** Evidence is mixed: third-party A/B tests show both lifts and drops, and Baymard's own work on it is paywalled ([summary of tests](https://cleancommit.io/ab-tests/mobile-bottom-sticky-add-to-cart-button/)). Use a small opaque bottom bar that appears only after the header CTA scrolls away and hides when the end CTA is on screen, and give the page matching `scroll-padding-bottom` so focused items are never covered (WCAG 2.4.11, technique C43). Ship it, then compare click-through on Vercel Analytics **(judgement)**.

**Screenshots.** Apple's product page guidance: use images captured from the real UI, the first one to three carry the essence, one benefit per image, and include a Dark Mode shot if the app has one ([App Store product page](https://developer.apple.com/app-store/product-page/)). That matches principle 3 in strategy.md.

**Frames.** Apple's marketing rules require Apple-provided bezels used unaltered and forbid "creating any simulation of an Apple product" ([marketing guidelines](https://developer.apple.com/app-store/marketing/guidelines/)). They govern App Store marketing, but they are a good reason not to draw an iPhone lookalike. The owner's own phone is Android and these are web apps, so use either a **generic neutral frame** (rounded rectangle, no notch, no buttons) or a **bare screenshot** with the radius token on the hue mat, as Rogue Amoeba does **(judgement)**. Browser chrome for sites, phone outline for PWAs, as strategy.md says.

**Gallery.** Phones: a horizontal `scroll-snap` row with captions always visible, never auto-advancing. Desktop: a 2 or 3 column grid; a click opens a native `<dialog>` with the full image **(judgement)**.

**Related items.** Use the homepage card component, not a second card language, so a project looks the same everywhere it appears.

## 4. Visual language that is holding up

**Type.** Keep Sofia Sans and Extra Condensed (03). Use a short scale of about five steps: 14, 16, 20, 28, and one fluid display size via `clamp()`, rather than every Tailwind step **(judgement)**. `text-wrap: balance` for headings (Chrome 130, Firefox 124, Safari 17.5 for the `text-wrap-style` longhand) and `text-wrap: pretty` for body (Chrome 130, Safari 26, not Firefox: harmless where unsupported). Source: [MDN BCD](https://github.com/mdn/browser-compat-data).

**Radius.** Pick one shape family and derive the rest: a small radius for controls, a larger one for surfaces, and inner = outer minus padding for nested corners. Tailwind v4 ships 8 radius steps (`--radius-xs` 0.125rem to `--radius-4xl` 2rem, in `node_modules/tailwindcss/theme.css`); the project currently collapses them to one token but uses pills and rounded cards beside it. `corner-shape: bevel` can draw the label's cut corner natively (Chrome 139, Safari 27.3 beta, Firefox preview), so the pseudo-element bevel can become a progressive enhancement.

**Surfaces and elevation.** Linear's 2024 redesign is the reference for "modern but calm": perceptually uniform colour (LCH), three theme inputs (base, accent, contrast) instead of 98 variables, and less accent bleeding into neutrals for "a more neutral, timeless" look ([Linear](https://linear.app/now/how-we-redesigned-the-linear-ui)). Radix's 12-step scale gives a role per step: 1 to 2 backgrounds, 3 to 5 component states, 6 to 8 borders and focus, 9 to 10 solid fills, 11 to 12 text ([Radix](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale)). Map the existing neutrals to those roles in both themes, and in dark mode raise elevation with a lighter surface plus a 1 px border, not shadows **(judgement)**.

**Per-item accents.** The OKLCH fixed-L/C system already does what Linear describes. Keep hue on the mat, the label fill, the focus ring and one small marker; keep text and buttons neutral. `contrast-color()` is now in all three engines (Chrome 147, Firefox 146, Safari 26) but the fixed ink already passes, so it is optional.

**Motion.**
- React `<ViewTransition>` is stable in React 19.3 ([announced 2026-09-09](https://react.dev/blog/2026/09/09/react-19-3)), not 19.2. The App Router runs its bundled React canary, so it works today with `react@19.2.8` in package.json (`node_modules/next/dist/docs/01-app/02-guides/view-transitions.md`). React does **not** turn animations off for reduced motion; CSS must ([react.dev](https://react.dev/reference/react/ViewTransition)).
- Same-document view transitions became Baseline on 2025-10-14 with Firefox 144 ([web.dev](https://web.dev/blog/same-document-view-transitions-are-now-baseline-newly-available)). Cross-document `@view-transition` reached Firefox 162 on 2026-12-08 (Chrome 126, Safari 18.2), but it is **same-origin only** ([Chrome docs](https://developer.chrome.com/docs/web-platform/view-transitions/cross-document)), so hub to `*.onovaza.com` can never animate.
- Scroll-driven animations are newly Baseline (Chrome 115, Safari 26, Firefox 159 of 2026-10-27). Fine for small touches inside `@supports (animation-timeline: scroll())` and a reduced-motion gate; never for anything content depends on.
- Best use: one shared-element morph from card cover to project cover. Everything else stays under 03's 400 ms contract.

**What reads dated now (judgement, with the evidence that exists).**
- Heavy glass and floating translucent bars. NN/G on iOS 26 Liquid Glass: content "technically in focus" that "you can't read", controls floating over content, "spectacle over usability" ([2025-10-10](https://www.nngroup.com/articles/liquid-glass/)); NN/G's [glassmorphism](https://www.nngroup.com/articles/glassmorphism/) piece also advises using it sparingly. The shadcn dialog overlay here uses `backdrop-blur-xs`; drop it.
- Bento grids used as decoration, gradient blobs and mesh backgrounds, purple-to-blue gradients (already banned by the 270 to 320 hue rule), scroll-jacking, cursor followers, autoplay hero video, and fade-in-on-scroll for every block.
- Holding up: neutral surfaces, real screenshots, big confident type, one accent per item, hairline borders, motion that explains where something went.

## 5. Accessibility and usability baselines

| Item | Requirement | Here |
|---|---|---|
| 2.5.8 Target Size (AA) | At least 24x24 CSS px, or spaced so 24 px circles do not overlap; inline links exempt ([Understanding](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)) | Footer links, breadcrumb, rotator tabs, chips. Aim for 44 px on primary touch actions (2.5.5 AAA). |
| 2.4.11 Focus Not Obscured (AA) | Focused item not entirely hidden by author content; sticky bars fail if they cover it; C43 `scroll-padding` is a sufficient fix ([Understanding](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html)) | Required the day a sticky CTA bar ships. |
| 3.3.8 Accessible Authentication (AA) | No cognitive test; codes must be pasteable, email links (G218) pass, do not block autofill ([Understanding](https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html)) | Already `autocomplete="one-time-code"` and `inputMode="numeric"`; never split the code into per-digit boxes that break paste. |
| 3.3.7 Redundant Entry, web.dev | Do not ask for the email twice ([web.dev sign-in forms](https://web.dev/articles/sign-in-form-best-practices)) | Code step should show the email with "смени". |
| 3.2.6 Consistent Help (A) | Same relative order of contact on every page | One footer. |
| 2.3.3 Animation from Interactions (AAA) | Motion can be disabled; `prefers-reduced-motion` is technique C39 ([Understanding](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)) | Keep the global reduce block; add the rotator and every new VT class to it. |
| INP | Good is 200 ms or less at p75 ([web.dev](https://web.dev/articles/inp)) | Static pages; keep client JS to the header slot and rotator. |

**Bulgarian specifics.**
- `hyphens: auto` needs `lang` plus a dictionary in the browser ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/hyphens)). Tested today in headless Chrome 154 on Linux with `lang="bg"`: a 120 px box hyphenated "Непротивоконституционствувателствувайте администрирането" cleanly, while `hyphens: manual` overflowed to 477 px. Chromium ships `hyph-bg.hyb` ([source](https://chromium.googlesource.com/chromium/src/+/master/third_party/hyphenation-patterns/hyb)). Firefox and Safari Bulgarian coverage not tested.
- Use it on body copy, pitches and narrow card text only; never on the за-phrase, names or buttons (a broken display word reads as a bug) **(judgement)**. Add `hyphenate-limit-chars: 8 4 3` where supported (Chrome 109, Firefox 137).
- Mono strings (domains) need `overflow-wrap: anywhere`, since hyphenation does not apply to them.
- Display type: Extra Condensed lowercase at 360 px must fit the longest за-phrase without hyphenation. Add a test or a `clamp()` floor that keeps "клиентите" and "приказките" on one line.

## 6. One Акаунт without friction

What suites do:
- **Say it in one sentence, once.** Proton: "One account for all Proton services." Atlassian: the account is "your online Atlassian identity that exists independently of the Atlassian apps you use" ([Atlassian](https://support.atlassian.com/atlassian-account/docs/what-is-an-atlassian-account/)).
- **Show what it opens.** Proton puts the product icons on the sign-in page itself. /vhod should list the Акаунт projects as small hue chips with their за-phrases.
- **Name the destination.** When someone arrives from `kafeto.onovaza.com`, /vhod should say "Влез, за да продължиш към онова за кафето", tinted with that hue, and return there. Kagi and Readwise give no such context, and it is the gap a shared sign-in most often leaves **(judgement)**.
- **One step for new and returning.** Already done (a new email creates the Акаунт). NN/G notes email OTPs cost an app switch and can land in spam ([Passwordless accounts, 2023](https://www.nngroup.com/articles/passwordless-accounts/)): say "провери и в Спам", offer resend after a short timer, and keep the tab waiting.
- **Google button by the rules.** Google requires the standard full-colour "G", unchanged; localised text is encouraged ("Продължи с Google"); it must be at least as prominent as other third-party options ([branding guidelines](https://developers.google.com/identity/branding-guidelines)). The monochrome Phosphor "G" breaks the colour rule.
- **Scope of Изход and deletion stated on the control**, using the glossary: Изход signs out of every project; Изтрий данните is per project; Изтрий Акаунта is only on the hub.
- **Passkeys later, optional.** NN/G: let people add stronger methods after the account exists, but do not force them.

## 7. Recommendations for онова за

Prioritised. Each respects strategy.md (phrase first, one system many accents, real work only, no hamburger, no tech layer, Bulgarian "ти" copy).

1. **Put the primary CTA in the first screen of every project page.** Order: за-phrase H1, pitch, CTA, facts line (Статус · Вид · domain), then the cover. Today it starts about 890 px down on a 390x844 phone.
2. **Repeat the CTA at the end of the project page** with the domain and "работи с Акаунт" or "без Вход", as Rogue Amoeba does; then add a mobile-only sticky CTA bar that appears after the header CTA leaves the screen, is opaque, and is backed by `scroll-padding-bottom` (WCAG 2.4.11).
3. **One card language.** Use the homepage shelf card for "Още онова за..." and for any future list, so a project looks the same everywhere; keep the bevelled label only as the project page header fill.
4. **One radius system.** Two or three radius steps (control, surface, pill only for chips), nested corners derived, documented as tokens; try `corner-shape: bevel` for the label cut as a progressive enhancement.
5. **Turn the footer into the site map.** Every project by за-phrase, Проекти, За мен, Вход/Акаунт, the three legal pages (add Обработване на данни), contact in a fixed order (WCAG 3.2.6).
6. **Make /vhod show and name what the Акаунт opens.** List the Акаунт projects as hue chips; when arriving from a subdomain, name it ("за да продължиш към онова за ...") and return there.
7. **Fix the Google button** to Google's branding rules: full-colour "G", "Продължи с Google", same size and weight as the primary button.
8. **Show signed-in state with an initial**, keep the word "Акаунт", no header dropdown; Изход and its "от всички проекти" scope live on /akaunt.
9. **Breadcrumbs: full trail on desktop, one "← Проекти" back link on phones**, current page unlinked, JSON-LD unchanged, hit areas at least 24 px.
10. **Bulgarian text care:** `hyphens: auto` plus `hyphenate-limit-chars` on body, pitches and card text only; `text-wrap: balance` on headings and `pretty` on paragraphs; `overflow-wrap: anywhere` on mono domains; a check that the longest за-phrase fits 360 px.
11. **Screenshots by Apple's content rules, without Apple hardware:** real UI, the first image carries the essence, one idea per image with a caption, a dark screenshot in dark mode; generic phone outline or bare screenshot on the hue mat, no iPhone lookalike.
12. **One meaningful motion:** a `<ViewTransition>` morph from card cover to project cover, every class added to the reduced-motion block; no scroll-reveal on blocks, and no attempt to animate into subdomains (same-origin only).
13. **Drop the remaining glass:** remove `backdrop-blur` from the dialog overlay; surfaces stay opaque with 1 px borders, and dark mode elevates by lighter surface, not shadow.
14. **Keep the header exactly three words plus wordmark, never sticky, never a hamburger**; revisit discovery only at 01's thresholds (chips at 15, visible search plus Ctrl/Cmd+K at 30).
