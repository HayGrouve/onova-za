# 06 UX and UI audit: онова за

Date: 2026-12-14. Scope: production (https://onovaza.com) at commit b6ba257, every public page, 1440x900 and 390x844, light and dark. No app code changed.
Method: agent-browser screenshots (viewport and full page), keyboard walk, tap target measurement (`getBoundingClientRect` on every link, button and input), CLS and LCP via PerformanceObserver, then the code behind each page.
Screenshots: `/tmp/claude-1000/-home-tsvetomir-projects-onova-za/595869b5-d3b9-48b3-bc54-5000393b4294/scratchpad/audit/` (session scratchpad, may be cleared). Names are `<page>-<width>-<scheme>[-full].png`, pages: `home`, `proekti`, `smetkata`, `kamping`, `dictum`, `klientite`, `zamen`, `vhod`, `poveritelnost`, `usloviya`, `404`, `akaunt`.
Project pages audited: `onova-za-smetkata` (own, Акаунт), `spisak-za-kamping` (own, no Вход), `dictum` (desktop), `onova-za-klientite` (system, Акаунт). There is no client project in the registry, so no client page exists to audit.

## 1. Summary

The homepage is now a modern, calm hub (soft radii, pill buttons, raised cards, muted hue washes, a careful rotator), but it is the only page built that way. Its surface system is scoped to `.home` on purpose (`src/components/home/home.module.css:1-18`), while every other page inherits the global 2px radius (`src/app/globals.css:34`, `:94-98`) and the older "label" language: full-bleed saturated fills, a clipped corner, square shadcn buttons. Clicking "Повече" on a home card therefore lands you on what looks like a different, older site, and in dark mode the jump is harsh (glowing mid-light slabs after muted washes). The project page is the weakest template: the primary CTA is not in the header (below the fold on a phone), the whole masthead is an invisible new-tab link, status/type/owner are missing despite the strategy, the name line repeats the H1, and the related "Още онова за..." labels are a third card style. `/proekti` and `/za-men` are thinner than their own meta descriptions promise. Performance, the skip link, focus rings, reduced motion and the rotator's pause logic are solid and should be kept. No console errors or page errors appeared on any page.

## 2. Page-by-page findings

### `/` Библиотека (home)

- **Medium. The hero stage is a dead end.** The big screenshot shows one project but is not a link, and nothing under it says where to go for that project. Evidence: `src/components/home/stage.tsx:42-65` (no anchor), `home-1440-light.png`. Direction: make the stage (or a small "онова за сметката →" caption) link to that project's page.
- **Medium. Вход appears three times for a signed-out visitor** (header, hero, Акаунт strip), with equal weight in the hero. Evidence: `src/components/home/hero.tsx:43-51`, `src/components/home/shelves.tsx:61-62`, `home-1440-light-full.png`. Direction: keep header + one contextual Вход (the Акаунт strip); make the hero secondary action something only the home can do.
- **Medium. Keyboard path: 7 rotator stops (6 words + pause) before the first card.** Focus correctly pauses the turn, and focus rings are visible, but the ring on a word hugs the text with no inner padding. Evidence: `src/components/home/rotator.tsx:228-263`, `src/components/home/hero.module.css:200`, `focus-rotator-1440-light.png`. Direction: make the word strip one roving-tabindex group (arrow keys inside, one Tab stop) and pad the button.
- **Low. Visible H1 and accessible H1 differ:** you see "онова за сметката", a screen reader hears "онова за малките полезни неща". Evidence: `src/components/home/hero.tsx:27-37`. Direction: fine as is, or announce the visible phrase via the sr-only text.
- **Low. Big dead band under the hero at 1440** (hero is `min-height: 100dvh`, content ends ~700px). Evidence: `src/components/home/hero.module.css:15`, `home-1440-light-full.png`. Direction: let the first shelf peek above the fold.
- **Low. Raw platform hosts on cards** ("onova-za-imotite.vercel.app", "palatki.netlify.app") next to `*.onovaza.com` ones. Evidence: `home-1440-light-full.png`, same on `/proekti`. Direction: content task: move them to subdomains or hide the host when it is not onovaza.com.
- **Low. "Влизаш веднъж, тук." reads oddly** (the comma + "тук" is ambiguous on a page about many projects). Evidence: `src/components/home/shelves.tsx:16`. Direction: "Влизаш веднъж, тук на онова за."-style rewrite.

### `/proekti` Индекс

- **Medium. The index shows no status, type or years**, though the strategy calls it a "dense table ... status, type, years, domain" and its own meta description promises "дали работи и от кога е". Evidence: `src/components/index/project-index.tsx:30-49`, `src/app/proekti/page.tsx:15`, `proekti-1440-light-full.png`. Direction: add status word + type (and year) columns; this is the "owner's dashboard".
- **Medium. A third visual language** (editorial ruled list, hue-coloured nouns, 2px top rule) unlike both the home cards and the project labels. It is clean on its own but does not feel like the same product as the home. Evidence: `src/components/index/project-index.module.css:4-39`. Direction: keep the density, adopt the home's tokens (status pill, hairlines, radius, button style).
- **Low. No lede, nothing but an H1.** Evidence: `src/app/proekti/page.tsx:27-31`. Direction: one sentence plus count ("7 проекта").
- **Low. On mobile the row arrow disappears**, so the only affordance is the coloured noun; the domain link sits inside the row as a second target. Evidence: `src/components/index/project-index.module.css:94-96`, `proekti-390-light-full.png`. Direction: keep a chevron on mobile.

### `/proekti/<slug>` Project page (smetkata, kamping, dictum, klientite)

- **High. Primary CTA is not in the header.** At 390 the "Отвори приложението" button starts after a ~880px masthead, i.e. below the first screen; at 1440 it sits at y≈832 in a right column beside "За какво ти е". Evidence: `src/app/proekti/[slug]/page.tsx:97-102`, `smetkata-390-light.png`, `smetkata-1440-light.png`. Direction: put the primary action (and Вход context for Акаунт projects) inside the masthead under the pitch, as the strategy's anatomy says.
- **High. The whole masthead is an invisible link that opens the app in a new tab** (stretched `::after` from the name link), while the visible CTA opens in the same tab. Clicking the screenshot or blank fill leaves the site. Evidence: `src/components/label/masthead.tsx:27-38`, `src/components/label/label.module.css:123-128`; hit test at (300,600), (1000,400), (200,250) all resolve to `https://smetkata.onovaza.com/ target=_blank`. Direction: one explicit CTA, no stretched link on the masthead.
- **High. Label look clashes with the home**: sharp corners, clipped corner, full-bleed `--fill` slab, frameless cropped phone screenshot, square full-width buttons. Evidence: `src/components/label/label.module.css:25-39`, `:265-282`, `src/components/project/actions.tsx:14`, `smetkata-1440-light.png` vs `home-1440-light.png`. Direction: rebuild the masthead from the home's stage (wash panel, framed phone/browser, pill buttons).
- **Medium. No status, type or owner on the page** (only a client chip, and there are no client projects). Evidence: `src/components/label/label.tsx:10-17`. Direction: show the same status pill and type as the home card in the masthead.
- **Medium. The name line repeats the H1** ("онова за сметката" then "Онова за сметката") on 5 of 7 projects; the home card and the index already suppress this. Evidence: `src/components/label/masthead.tsx:28-41` vs `src/components/home/project-card.tsx:36-37`, `src/components/index/project-index.tsx:12-13`. Direction: reuse the same "name adds something" rule. The H1 accessible name is currently "онова за сметката: Онова за сметката (отваря се в нов раздел)".
- **Medium. Thin body.** One paragraph, no extra screens on any audited project, Dictum has no image at all, and Акаунт projects never mention the Акаунт or Вход. Evidence: `dictum-1440-light-full.png`, `smetkata-1440-light-full.png`. Direction: add a facts row (status, вид, адрес, "Влизаш с Акаунта"), and 1 to 3 captioned screens per project.
- **Medium. "Още онова за..." is a third card style**: label slabs with no screenshot, no status, no "Отвори"; on mobile three ~210px saturated blocks stack. Evidence: `src/components/label/label.tsx:20-48`, `smetkata-390-dark-full.png`. Direction: reuse the home `ProjectCard` (or a compact variant).
- **Low. Download verb differs**: "Свали" on the home card, "Изтегли" on the project page; "Отвори" vs "Отвори приложението/системата". Evidence: `src/components/home/project-card.tsx:30`, `src/components/project/actions.tsx:7-12`, `:39`. Direction: pick one verb set.
- **Low. Breadcrumb current item uses the capitalised name** ("Онова за сметката"), links are 17px tall. Evidence: `src/app/proekti/[slug]/page.tsx:89-91`. Direction: use the за-фраза, pad links.
- **Low. Low-res cover for klientite** (373x843 source shown in a 240 to 272px phone; soft on 2x screens). Evidence: `src/content/projects/onova-za-klientite/today.webp`. Direction: re-export at 780px wide like the others.
- **Copy, Medium.** Smetkata's body ends "Без регистрация." while the home files it under "С един Акаунт" with a Вход button, and GLOSSARY says avoid "регистрация". Evidence: `src/content/projects/onova-za-smetkata/index.ts:34`. Direction: "Гостите на масата не влизат никъде." or similar. Dictum says "без акаунт" lowercase (`src/content/projects/dictum/index.ts:9`), fine as a generic word but reads like the Акаунт in this UI.

### `/za-men`

- **Medium. A stub.** One sentence; at 1440 about 60% of the viewport is empty. Meta promises "Защо проектите ми се казват „онова за“" but the page never explains it (the definition lives only on the home). Evidence: `src/app/za-men/page.tsx:16`, `:36-42`, `zamen-1440-light-full.png`. Direction: add the definition block, a short why, a photo or mark, and the project list.
- **Low. Square email button** (shadcn, 2px) while the home's "Пиши ми" is a pill; the button label is the full email address. Evidence: `src/app/za-men/page.tsx:53-62`. Direction: pill "Пиши ми" with the address as secondary text.
- **Low. Copy tension:** "малки приложения за големите проблеми" here vs "всекидневни дребни проблеми" in the root description. Evidence: `src/app/za-men/page.tsx:40`, `src/app/layout.tsx:17`. Direction: pick one framing.

### `/vhod` (and `/akaunt` signed out)

- `/akaunt` signed out redirects client-side to `/vhod?redirect_url=%2Fakaunt`; Вход gives no hint why you landed there. Low.
- **Medium. Square, older styling**: 64px input over a 48px button, square corners. Evidence: `src/components/vhod/vhod-form.tsx:334`, `:340`, `vhod-1440-light.png`. Direction: home tokens, matched heights.
- **Medium. Google is demoted to a text link** ("Или влез с Google", 40px tall) though many people will use it. Evidence: `src/components/vhod/vhod-form.tsx:276-284`. Direction: a real secondary button with the Google mark.
- **Low. Voice switches to "ние"** ("ще ти пратим", "правим ти", "Как пазим") while the rest of the site is "аз". Evidence: `src/components/vhod/vhod-form.tsx:235`, `vhod-390-dark.png`. Direction: "ще ти пратя код", or neutral passive.
- **Low. Eyebrow "онова за" above "Кой си?"** reads as one phrase ("онова за Кой си?"). Evidence: `vhod-1440-light.png`. Direction: only show the eyebrow when arriving from a project ("онова за сметката").

### `/poveritelnost`, `/usloviya`

- Plain inner-page style (square, no fills): consistent with `/za-men`, not with the home. Readable in both themes. Low.
- **Low. On mobile the 17-item TOC fills the whole first screen** before any content, and TOC links are 17px tall. Evidence: `poveritelnost-390-dark.png`, `src/components/legal/legal-page.tsx:61-64`. Direction: collapse the TOC into `<details>` on mobile, pad links.

### 404

- **Low. Uses the old saturated chip fills** (square, full-chroma, bright in dark mode). Evidence: `src/app/not-found.tsx:27`, `404-1440-dark.png`. Direction: home-style pills with the hue wash.

### Global header and footer

- **Medium. Вход sits detached** from the other nav links: it is an inline-grid reserving the width of the hidden "Акаунт" and right-aligns. Evidence: `src/components/nav-akaunt.tsx:36`, `:58`, `home-1440-light.png`. Direction: reserve width on the left side or accept the shift; or make Вход a small pill button, distinct from the two section links.
- **Medium. Tap targets**: nav links 40px tall, wordmark 28px, footer links 17px, legal TOC 17px, breadcrumbs 17px, 404 chips 34px, home "Повече за мен" 42px. Evidence: `src/components/nav-link.tsx:16`, `src/components/site-footer.tsx:12`, `:30-46`. Direction: 44px minimum via padding.
- **Low. Header is not sticky**; the mobile home is ~5,300px tall. Evidence: `src/components/site-header.tsx:10`. Direction: sticky (or show-on-scroll-up) header with a hairline.
- **Low. Footer has no site nav** (only legal + profiles, which repeat /za-men). Direction: add Проекти, За мен, Вход/Акаунт.

## 3. Cross-cutting problems, ranked

1. **Two design systems.** Home: `--r-panel 1.75rem`, `--r-card 1.25rem`, pills, hairline + layered shadow, washes at L 0.94/0.25 (`home.module.css:12-47`). Everyone else: `--radius 0.125rem` and every Tailwind radius collapsed onto it (`globals.css:34`, `:94-98`), shadcn square buttons, clipped labels. Promote the home tokens to `:root` and rebuild the label, buttons, inputs and chips on them.
2. **Project page hierarchy** (CTA placement, invisible stretched link, missing facts, repeated name). This is the page most visitors arrive on from search and shares.
3. **Dark mode slabs.** `--fill` in dark is `oklch(0.72 0.105 h)` (`globals.css:52`): big mid-light saturated areas on `#0d1013`. Home dark uses `oklch(0.25 0.028 h)` washes and looks right. Use washes for large areas, keep `--fill` for small marks.
4. **Card fragmentation.** Home `ProjectCard`, `/proekti` row, "Още онова за..." label, 404 chip: four renderings of a project. Converge on the home card plus one compact row.
5. **Status and facts only on the home.** Strategy says status always shown as a word; project pages and the index never show it.
6. **Thin secondary pages** (`/za-men`, `/proekti` intro, project bodies) next to a rich home.
7. **Tap targets under 44px** in header, footer, breadcrumbs, TOC.
8. **Copy consistency**: verbs (Свали/Изтегли, Отвори/Отвори приложението), voice (аз vs ние on Вход), "Без регистрация" vs Акаунт, capitalised "Онова за ..." names next to lowercase phrases.
9. **Wayfinding from the home's hero** (stage not clickable) and no persistent header on long pages.

## 4. What works and must be kept

- **The за-фраза mechanic and type**: Sofia Sans Extra Condensed with Bulgarian forms, "онова за ___" as the H1 everywhere, the dictionary definition in the closing.
- **Home shelves and cards**: grouping by how you use a project, real screenshots in framed wells, status as a word with a dot, "Отвори" + "Повече" with project-specific sr-only names (`project-card.tsx:171-184`).
- **Rotator accessibility**: pause button, pause on hover/focus/off-screen/hidden tab, no auto-advance under reduced motion, `aria-pressed`, only the active slide exposed (`rotator.tsx`, `hero.module.css`).
- **Performance**: static pages, Clerk loaded only on `/vhod` and `/akaunt`, one hero image on first load, CLS 0.000 on home and project pages at both widths, LCP 100 to 180 ms (warm cache; cold numbers not measured).
- **Accessibility basics**: skip link, 2px foreground focus outline on every stop walked, `lang="bg"`, alt text on every screenshot (schema-enforced), `aria-current` on nav, breadcrumbs with `aria-current`.
- **Header active state**: "Проекти" stays underlined on project pages; breadcrumbs give a clear way back.
- **Theme tokens**: `light-dark()` palette with documented contrast; dark home is the best-looking view on the site.
- **No console errors or page errors** on any audited page.
