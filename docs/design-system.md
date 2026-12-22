# онова за: design system

The one look for every page: soft surfaces, pill buttons, calm hue washes. Tokens live in `src/app/globals.css` (the source of truth, commented). Brand and IA: `docs/strategy.md`. Dials: DESIGN_VARIANCE 6, MOTION_INTENSITY 4, VISUAL_DENSITY 4.

**Never changes:** the за-фраза is the biggest text on every card and page; Sofia Sans and Sofia Sans Extra Condensed (`font-display`); one OKLCH hue per project; cool greys; Bulgarian "ти" copy with no em or en dashes; URLs, nav labels and JSON-LD.

**Gone, do not bring back:** the 2px `--radius`, clipped corners, full-bleed `--fill` slabs, square buttons, `backdrop-blur` (the app drawer is the one thing made of glass, see "App drawer"), a hamburger.

## Surfaces

| Level  | Token          | Tailwind        | Use                                                  |
| ------ | -------------- | --------------- | ---------------------------------------------------- |
| page   | `--background` | `bg-background` | the page                                             |
| raised | `--raised`     | `bg-raised`     | cards, dialogs, inputs, secondary buttons            |
| sunken | `--surface`    | `bg-surface`    | quiet bands, code, a browser bar, the footer (mixed) |

- A raised thing gets `box-shadow: var(--shadow-raised)` (`shadow-raised`): a hairline plus a soft ink-tinted shadow in light. In dark the shadow is transparent and a lighter surface, the hairline and a 1px top sheen do the lifting. Never add a dark-mode drop shadow.
- Floating layers (dialogs) use `--shadow-float` over `--scrim`. Opaque, never blurred. The app drawer is the one exception.
- Lines: `--hairline` and `--hairline-strong` (ink at 9% and 16%) for edges of surfaces, `--border` for rules, `--control-line` for the edge of an input (3:1, must be seen).
- Use a card only when lifting it says something. Group with space or one hairline first.

## Radius

One soft family. Use the role, never a number.

| Role    | Token         | Tailwind          | Use                                   |
| ------- | ------------- | ----------------- | ------------------------------------- |
| control | `--r-control` | `rounded-control` | inputs, tabs, small boxes (0.75rem)   |
| card    | `--r-card`    | `rounded-card`    | cards, dialogs, text panels (1.25rem) |
| panel   | `--r-panel`   | `rounded-panel`   | the one big stage of a page (1.75rem) |
| pill    | `--r-pill`    | `rounded-pill`    | every button, chip and status         |
| frame   | `--r-frame`   | `rounded-frame`   | a screenshot or its window (0.75rem)  |
| well    | `--r-well`    | `rounded-well`    | what sits `--inset` inside a card     |

- Nested corners are concentric: inner = outer minus the inset between them (`--r-well` is `--r-card` minus `--inset`, 0.375rem). Follow the same sum for any new nesting.
- On a phone the panel steps down to the card radius.
- Tailwind's `rounded-sm` to `rounded-4xl` are mapped onto these roles, so shadcn components land in the system.

## Colour and washes

- Text is `--foreground` or `--muted-foreground` everywhere, on every surface and wash. Buttons stay neutral.
- A project's hue: spread `accent(p.hue)` (`src/lib/accent.ts`) on the element. It sets `--h` and `data-accent`, which recomputes the tokens below for that subtree.
- **Large areas use `--wash`** (`bg-wash`) with a `--wash-edge` hairline: L 0.94 light, L 0.25 dark. Calm in both themes; ink on it is at least 13.7:1 and muted text 5.9:1 for every allowed hue (`tests/content.test.ts`).
- `--shade` is the shadow a screenshot casts on its wash.
- **`--fill` and `--tint` are for small marks only**: a dot, the selection, an underline, a coloured noun. Never a slab, never a section background.
- Status dots are the only other colour, and the word is always beside them.

## Buttons and controls

One system, in `src/components/ui/button.tsx`. Use `<Button>` or, for links, `className={buttonVariants({ variant, size })}`. The classes behind them are `.btn .btn-primary` and so on, usable in plain markup too.

| Variant             | Use                                                    |
| ------------------- | ------------------------------------------------------ |
| `primary` (default) | ink pill. The one thing to do here. One per group.     |
| `secondary`         | raised pill with a hairline. The other thing.          |
| `quiet`             | text button, fill on hover. The third thing, row acts. |
| `danger`            | deletes something.                                     |

- Sizes: default 44px; `lg` 48px (52px from a tablet) for a hero; `sm` looks 36px and still takes a 44px touch; `icon` is a 44px circle and needs a name.
- Focus is the global 2px ink outline (`:focus-visible`); press moves 1px down. Do not restyle either.
- Labels: one or two words, one line. "Отвори" opens the project where it lives, **"Свали" is the only word for a download**, "Повече" goes to the project page. In a list, add the project in `sr-only` text ("Отвори онова за сметката").
- Inline links: `link-prose` in running text, `link-quiet` in navigation and lists. Give standalone links a hit area of at least 24px.
- `<Input>` (`.field`): 48px, control radius, raised, label above, error below. Never placeholder-as-label. An empty required field is answered in the browser, in our words, before anything is sent; after an error, focus goes to the field it is about.
- The Google button on Вход is the one button off the tokens: Google's own fill, edge and text colours for light and dark (`GOOGLE` in `vhod-form.tsx`), in our pill, size and type.
- `<Badge>` (`.chip`): `neutral`, `outline`, `wash` (needs `data-accent`). Never on top of an image.
- `<Dialog>` and `<Tabs>` are already on the tokens. Add more with `npx shadcn@latest add`, then move them onto these tokens before use; never ship a shadcn default.

## ProjectCard

`src/components/project-card/project-card.tsx`. The only way to show a project in a list: the home shelves, related projects, the 404, anything new.

```tsx
<ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
  {items.map((p) => (
    <ProjectCard key={p.slug} project={p} headingLevel="h3" />
  ))}
</ul>
```

- It is an `<li>` and takes `className`, `style` and `headingLevel` (`h2` or `h3`).
- Inside: the hue well with the real screenshot (or the pitch in display type when there is none), "онова за {за}", `<Status>`, the domain, the pitch, then "Отвори" or "Свали" and "Повече". Two separate links, no nested or stretched link.
- `<Status status={p.status} />` (`project-card/status.tsx`) is the status pill for every other place too (project page header, index rows).
- Do not build a second card for a project. If a list needs less, ask whether it needs to be a list of cards at all (the index is rows, the footer is links).

## Header and footer

- **Header** (`site-header.tsx`): sticky, opaque, 56px (`--header-h`). Wordmark, Проекти, За мен, then the Акаунт slot: "Вход" signed out, a disc with your initial and "Акаунт" signed in. The slot keeps one width in both states. The current section is a filled pill plus `aria-current`. One line at 360px, every target 44px. The hairline appears on scroll through a CSS scroll timeline; no scroll listeners anywhere.
- Because it is sticky: `html` has `scroll-padding-top`, so anchors and focus land below it (WCAG 2.4.11). A sticky sidebar uses the `sticky-below-header` utility (for example `lg:sticky-below-header`), never `top-6`. A sticky bottom bar must add matching `scroll-padding-bottom`.
- **Footer** (`site-footer.tsx`): the site map. The "онова за" dictionary line, every project from the registry, Всички проекти, За мен, Вход or Акаунт, the three legal pages, then email, GitHub, LinkedIn in that fixed order. Do not repeat the definition right above it on a page. A page that defines the name itself (`/za-men`) marks that element with `data-definition`, and the footer leaves its line out there.
- Layers: `--z-drawer-trigger` 35, `--z-header` 40, `--z-dialog` 50, `--z-skip` 60. Nothing else gets a z-index above 1.

## App drawer

`src/components/app-drawer/`. Every project one tap away, on every page, and what the installed hub starts in. Mounted once in the root layout, outside header, main and footer. Its data is `drawerGroups(projects)` (`src/lib/app-drawer.ts`): Мои, then За клиенти.

- **The one place that plays, and the one thing made of glass.** Everywhere else motion is fast and rare and surfaces are opaque. The drawer is a launcher, opened for a second at a time, and it is allowed to be lively: frosted glass, a springy entrance, a glow under the pointer. The licence stops at the sheet and its tab; nothing of it goes on a page. No rainbow: the only colour on it is the icons and the one project you point at.
- **The tab**: the lip of the drawer on the bottom edge, a grab bar and "Приложения". Frosted like the sheet (`--tab-glass`), with a neutral grab bar (`--grabber`, the sheet's handle too). It looks 36px tall (`--drawer-trigger-h`) and takes a 44px touch; `--drawer-trigger-bottom` is what a phone's home bar adds under it. Tap it or pull it up. Raised, never floating: `--shadow-raised`.
- Because it covers the bottom edge: `html` has `scroll-padding-bottom` from the same two tokens, and the footer's bottom padding ends its last line above the tab. Anything new at the bottom edge uses them too.
- **One thing at the bottom edge.** `StickyCta` (`project/sticky-cta.tsx`, phones only) marks itself `data-sticky-cta` and, while up, `data-shown`. The tab steps down out of view for as long as both are there. A new bottom bar does the same or the two will stack.
- **The sheet**: a Radix dialog on `--z-dialog`, frosted glass with `--shadow-float` over a scrim thinner than a dialog's (`--drawer-scrim`). Flush with the bottom on a phone with `--r-panel` top corners, a floating `--r-panel` panel from 40rem. Four icons across, the за-фраза under each. The mark, the group titles and the first icon of a row share one left edge; the close control ends on the right edge of the last icon.
- **The glass**: each surface is `--raised` with some of it taken away (`--sheet-glass`, `--tab-glass`, and `--head-glass` laid on top behind the header) over `backdrop-filter: var(--frost)`, with a bright rim (`--rim`). `.light` adds a shine across the top corner, a fine grain, and a glow under the pointer in the hue of the project it is on. Text on glass is `--foreground`, never `--muted-foreground`: there is no telling how dark the page behind is. `tests/app-drawer.test.ts` reads the amounts from the stylesheet and puts every colour a page can show behind them: text keeps 4.5:1 and the coloured за-фраза in the header 3:1. Change an amount and run it. Without `backdrop-filter`, or with `prefers-reduced-transparency: reduce`, both surfaces are plain opaque `--raised`.
- **The blank**: the header reads "онова за" and a rule. Point at a project (a mouse over it, a finger on it, the keyboard's focus) and its за-фраза fills the blank in its `--tint`, the icon steps forward and the rest step back. For the eye only (`aria-hidden`): each link already says its whole phrase. A за-фраза too long for the header is scaled to fit, never cut.
- **Arriving and leaving**: the sheet rises with a small bounce, the icons arrive one after another (`--i`), and a project that opens spreads its colour over the sheet from its icon. All of it sits inside `prefers-reduced-motion: no-preference`; with motion reduced the sheet and the icons simply stand there.
- Drag it down by the handle, the header or the grid (while the grid is at its top) to close it. Whatever follows a finger moves through `style`, never through state.
- **`ProjectIcon`** (`project-icon.tsx`): the one icon tile for a project, a squircle lit in the project's hue like an icon on a phone: light on its top left corner, shade towards the bottom right, a little of its own colour cast under it, and its Phosphor glyph in a deep ink of the same hue. Dark keeps the same tile a step dimmer. `tests/project-icon.test.ts` holds the glyph to 4.5:1 on the tile's darkest corner for every allowed hue. Whatever holds it can set `--project-icon-size`, and raise `--project-icon-lift` from 0 to 1 to lift it. A new icon name goes in `src/lib/project-icons.ts` and in the map here; the typecheck fails until both have it.
- **What it remembers** (`src/lib/drawer-memory.ts`): pins, the last four opened and the news you have seen, in `localStorage`, versioned and checked on read. It is read once, as the drawer opens, so nothing changes under a finger. A new key is a line on `/poveritelnost` too; a test holds the page to the list.
- **Order**: Закачени, Последно отваряни (smaller, and only when the pins do not hold all of it), Мои, За клиенти. A project stands once among the pins and the groups.
- **Подреди** (`arrange.tsx`, loaded when asked for): the same grid, with projects to press instead of links. A press pins and lifts; a lifted one moves with the arrows, the two buttons in the bar or a drag, so nothing needs a drag (WCAG 2.5.7). A pinned project leaves its outline at home. A pin follows a finger at once, the rest wait for a short hold so the grid still scrolls, and only the handle and the header close the sheet from here.
- **The keyboard**: Ctrl K (⌘ K) opens it; `use-open-key.ts` says why not a bare key. The blank in the header is a real field: letters go to it from anywhere on the sheet, Enter opens the first match, arrows walk the grid, Escape goes back one step at a time. A finger passes through the field, so a phone's keyboard never comes up by itself. The key is on the tab only where there is a mouse.
- **Ново**: a word on the icon and in the link's name, for `news` you have not been shown. Nothing is new on a first visit.
- **Shortcuts** of the installed hub go through `/otvori/<slug>`, because a manifest only takes addresses of its own.
- A live project opens where it lives, in a new tab. One that is not goes to its page, and carries a small corner mark that says why (for the computer, or not out yet); the word is in the link's name.
- **Launcher**: `/?drawer=1` (the manifest's `start_url`) or an installed hub opens the drawer as the page starts, fills the phone, and swaps the X for "Към сайта". There is always exactly one way out in the header. The query is cleaned off the URL; `sessionStorage` keeps a reload from opening it again.

## Bulgarian text

- Headings: `text-wrap: balance`, never hyphenated. The за-фраза, names, buttons and domains are never hyphenated (`hyphens-manual` if one sits inside a `<p>`). A person's name in running text goes in `<Name>` (`components/inline.tsx`).
- Running text (`p`, `dd`, `figcaption`, `article li`): `text-wrap: pretty`, `hyphens: auto` with `hyphenate-limit-chars: 8 4 3`. This is global; pitches and card text get it for free.
- Domains and code: `font-mono`, which also sets `overflow-wrap: anywhere`.
- The longest за-фраза must fit a 360px phone on one line at display size. `e2e/smoke.spec.ts` fails on any sideways scroll at 360px.

## Motion

Fast and rare. Nothing over 400ms. Tokens: `--dur-press` 120ms, `--dur-hover` 160ms, `--dur-move` 340ms, `--ease-out`.

The app drawer is the one exception, see "App drawer": it has its own spring (`--spring`) and longer entrances.

- Put every `transition` and `animation` inside `@media (prefers-reduced-motion: no-preference)`. The global reduce block is the safety net, not the plan.
- Animate `transform` and `opacity` (and colour on hover). No scroll reveals, no parallax, no looping decoration.
- Page changes fade and rise through `src/app/template.tsx`. Every `::view-transition-*` rule lives in the motion block of `globals.css`.

### View transition names

| Name                 | On                                                        |
| -------------------- | --------------------------------------------------------- |
| `cover-<slug>`       | the hue well of a `ProjectCard`, and that project's cover |
| `site-header`        | the header, so a morphing cover passes under it           |
| `app-drawer-trigger` | the app drawer's tab, for the same reason                 |

To pair a project page cover with its card, wrap the cover panel (the wash panel, not the bare image) in:

```tsx
<ViewTransition name={coverTransitionName(p.slug)} share="morph" default="none">
```

`coverTransitionName` is exported from `project-card.tsx`. A name must be unique on a page, so show one card per project per page and never a card for the project whose page it is.

The home page shows a project on the stage and on its card. `<CoverOwner>` (`project-card/cover-owner.tsx`) wraps both and lets one of them hold the name: the card, until the stage's own "Повече" is pressed. Anything else that shows a cover beside the cards goes through it too.

## Before you ship a page

1. Light and dark, 1440 and 390 wide, plus one look at 360.
2. One radius family, one button system, washes not slabs, the за-фраза biggest.
3. `pnpm run ci:preflight`, then `pnpm exec playwright test e2e/smoke.spec.ts e2e/redirects.spec.ts e2e/app-drawer.spec.ts`.
