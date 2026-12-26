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
| 6   | Clerk patch updates wait in #92                                     | 2      | 1      | Med  | DEFER   |
| 7   | "Искам сайт" does nothing without a mail program                    | 3      | 2      | Low  | DEFER   |
| 8   | The installed hub shows the browser's error page when offline       | 2      | 3      | Med  | DEFER   |
| 9   | TypeScript 7, ESLint 10 and Playwright 1.66 are waiting             | 2      | 3      | Med  | DEFER   |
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

- **6. Clerk 7.15.3.** It is the sign-in library, and changes to auth are out of scope. #92 passed CI and the preview.
- **7. A way to copy the address.** On a computer without a mail program the main button does nothing. The address is beside it in the contact section but not in the hero. Adding a control to a page the owner wants calmer is the owner's decision.
- **8. Offline page.** Needs a service worker, which is hard to take back once installed.
- **9. Major tool updates.** typescript-eslint has to support TypeScript 7 first. Playwright needs the image tag in three workflows changed in the same commit.
- **10. Drawer on demand.** Lighthouse estimates 25 KB of unused JavaScript. The drawer is a core flow and the score is already 99.
- **11. `/vhod` LCP.** The largest text is the legal notice, which shows only after the page runs, on purpose (`legal-notices.tsx`). Rendering it earlier touches Вход.

## Rollback

Vercel deploys `main`. Roll back with Instant Rollback in the Vercel dashboard, or revert the merge commit through a PR.
