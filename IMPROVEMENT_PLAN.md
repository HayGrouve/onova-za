# Improvement plan, 26 December 2026

An audit of the site at `eb83e65`. Settled decisions in `docs/redesign-brief.md` were not reopened.

## Baseline

Local production build, Node 24, no Clerk keys. Lighthouse 13 mobile preset with simulated throttling, one run per page.

| Check                          | Result                                                                              |
| ------------------------------ | ----------------------------------------------------------------------------------- |
| `pnpm run ci:preflight`        | Passes. 283 unit tests in 33 files, no lint, type or knip findings                  |
| Playwright, desktop and mobile | 394 passed, 34 skipped, 0 failed. The Clerk specs need keys and run in CI           |
| `pnpm audit`                   | 1 moderate, development only (`semver` 6.3.1)                                       |
| JavaScript on `/`              | 233 KB gzip referenced, 194 KB without the `nomodule` polyfill modern browsers skip |
| CSS on `/`                     | 24 KB gzip                                                                          |

| Page                         | Performance | Accessibility | Best practices | SEO                       | LCP   | TBT    | CLS |
| ---------------------------- | ----------- | ------------- | -------------- | ------------------------- | ----- | ------ | --- |
| `/`                          | 99          | 100           | 100            | 100                       | 1.2 s | 110 ms | 0   |
| `/proekti`                   | 99          | 100           | 100            | 100                       | 1.2 s | 110 ms | 0   |
| `/proekti/onova-za-smetkata` | 99          | 100           | 100            | 100                       | 1.6 s | 90 ms  | 0   |
| `/proekti/pops-and-love`     | 99          | 100           | 100            | 100                       | 1.4 s | 120 ms | 0   |
| `/za-men`                    | 99          | 100           | 100            | 100                       | 1.2 s | 100 ms | 0   |
| `/en`                        | 100         | 100           | 100            | 100                       | 1.2 s | 60 ms  | 0   |
| `/vhod`                      | 86          | 100           | 100            | 66, because it is noindex | 4.0 s | 130 ms | 0   |

## Findings

Impact and effort go from 1 to 5.

| #   | Finding                                                             | Impact | Effort | Risk | Verdict |
| --- | ------------------------------------------------------------------- | ------ | ------ | ---- | ------- |
| 1   | Next.js 16.5.1 misses the December security release                 | 4      | 1      | Low  | SHIP    |
| 2   | Production checks cover only `/`, `/vhod` and a hand-kept host list | 3      | 2      | Low  | SHIP    |
| 3   | The Dependabot development group can never pass, CI token unscoped  | 3      | 1      | Low  | SHIP    |
| 4   | Structured data gives the wrong language for a bilingual site       | 2      | 1      | Low  | SHIP    |
| 5   | A console warning on every page from a removed Chrome feature       | 1      | 1      | Low  | SHIP    |
| 6   | Clerk patch updates wait in #92                                     | 2      | 1      | Med  | DONE    |
| 7   | "Искам сайт" does nothing without a mail program                    | 3      | 2      | Low  | DONE    |
| 8   | The installed hub shows the browser's error page when offline       | 2      | 3      | Med  | DEFER   |
| 9   | TypeScript 7, ESLint 10 and Playwright 1.66 are waiting             | 2      | 3      | Med  | PART    |
| 10  | The app drawer's code loads on every page                           | 2      | 3      | Med  | DEFER   |
| 11  | `/vhod` has a 4.0 s LCP                                             | 2      | 2      | Med  | DEFER   |

Checked and found sound: focus hidden behind the fixed header or drawer tab (24 page and size combinations, both directions), forced colours, internal links and anchors, duplicate ids, Clerk blocked or slow, `redirect_url` handling, blocked storage.

## SHIP, in order

### 1. Next.js 16.5.3 and semver 6.3.2

Evidence: `package.json` pins 16.5.1. Release 16.5.2 fixes 5 high and 3 moderate advisories (notes quoted in #91, <https://nextjs.org/blog/december-2026-security-release>). Real exposure here is limited: the site has no Server Actions, middleware or image optimiser. `pnpm audit` does not list the Next advisories.

- `next` and `eslint-config-next` are exactly 16.5.3; `semver` 6 resolves to 6.3.2 or later through the lockfile alone.
- React, Clerk and everything else keep their versions.
- `pnpm audit` is clean; preflight and e2e pass.

### 2. Production checks that cover the site

Evidence: `e2e/uptime.check.ts:10` lists subdomains by hand although `next.config.ts` has them, and only `/` and `/vhod` of the hub are opened. A broken project page, a lost security header or a lost `onova-za.vercel.app` redirect in production would go unnoticed.

- Subdomains come from `next.config.ts`; a unit test proves that all are covered.
- Every public page answers 200 with its one `h1`; the security headers are what the config says; `onova-za.vercel.app` answers 308 to the domain.
- Read-only requests. The existing checks stay as strict as they are, and the run stays well inside its 15 minutes.

### 3. Dependabot groups that can pass, and a read-only CI token

Evidence: #93 fails since 21 December with "typescript-eslint does not support TS 7.0" and with a missing browser, because Dependabot cannot move the Playwright image tag. `ci.yml` has no `permissions` and no `timeout-minutes`; the other two workflows have both.

- The development group takes minor and patch updates only, without `@playwright/test`; majors come one by one.
- `@types/node` stays on the major version of `.nvmrc`.
- `ci.yml` has `contents: read` and a timeout. Job names stay, because `preflight` is a required check.

### 4. The right language in structured data

Evidence: `src/lib/seo.ts`, the `CreativeWork` branch of `projectGraph`, always says `bg`. Pops and Love has `uiLanguage: 'both'` and its page says "На български и на английски".

- Every kind of project takes `inLanguage` from `uiLanguage`; the others do not change.
- Unit tests cover `projectGraph` for an app, a desktop app, a client site and a system.

### 5. No `browsing-topics` in Permissions-Policy

Evidence: Chromium 159 logs "Unrecognized feature: 'browsing-topics'" on every page. Chrome has removed the Topics API.

- The feature is gone from `next.config.ts`; the other directives stay.
- A test fails if a page logs a Permissions-Policy warning.

## DEFER

- **8. Offline page.** Needs a service worker, which is hard to take back once installed.
- **9. TypeScript 7 and ESLint 10.** typescript-eslint has to support TypeScript 7 first. TypeScript 6 and Playwright 1.66 are done (below).
- **10. Drawer on demand.** Lighthouse estimates 25 KB of unused JavaScript. The drawer is a core flow and the score is already 99.
- **11. `/vhod` LCP.** The largest text is the legal notice, which shows only after the page runs, on purpose (`legal-notices.tsx`). Rendering it earlier touches Вход.

## Done on 28 December 2026

- **6. Clerk 7.15.3** (#92). Nothing in the notes from 7.15.0 touches what this site uses: the one breaking change is in `@clerk/nextjs/preview`.
- **7. The address beside "Искам сайт".** `CopyAddress` shows it with a copy button in the heroes of `/`, `/za-men` and `/en`, and in the bar on a client's page. When the browser refuses, the address is selected and a note says so for ten seconds, over the page and not in it. The bar is 86 px on a phone. On a phone on its side and with very large text the address leaves the bar, and the end of the page has it. `e2e/copy-address.spec.ts` holds all of this.
- **9, in part.** TypeScript 6.0.3 (#110), and Playwright 1.66.1 (#111) with its image tag in the three workflows.
- **Other updates**: development tools (#109), tw-animate-css 1.5.0 (#96), cn 0.5.2 (#94), radix-ui 1.9.1 (#95), React 19.3.1 (#107).
- **The build warning about `:target-current`.** The rule moved out of the CSS module into `legal-page.tsx`; a test checks that the contents still mark the section you are in.
- **What Изход leaves in the browser.** Each project is on an address of its own, so the hub cannot reach what it keeps there. `/akaunt` now says which projects keep something until they are opened after Изход, and that the Бърза сметка of Сметката stays until you close it. `/poveritelnost` says the same for Кухнята, Кафето and Сметката, as it did for Клиентите.

## Rollback

Vercel deploys `main`. Roll back with Instant Rollback in the Vercel dashboard, or revert the merge commit through a PR.
