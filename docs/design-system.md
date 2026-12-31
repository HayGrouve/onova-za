# онова за: design system

The one look for every page: **Табло**, a painted tool board where each tool's outline is on the wall. "The name is missing. The shape is not." Why it looks like this and what it must never become: `docs/redesign-brief.md`. Tokens live in `src/app/globals.css` (the source of truth, commented). Brand and IA: `docs/strategy.md`.

**Never:** a bordered card, a hairline with a soft shadow, a pill, a chip, a coloured status dot, a small label above a heading, 01/02/03, monospace for flavour, an arrow on every link, a gradient, texture, hooks or screws, an outline button.

**One line to follow.** Every page is one column of sections read from top to bottom, each with one heading that says what it is and one kind of thing in it. The home page: who and what, За клиенти, Моите приложения, how to write. A section earns its place only if a stranger needs it there; dated news and extra pictures stand a page deeper.

## What is painted

| Thing          | Token       | Use                                                                                   |
| -------------- | ----------- | ------------------------------------------------------------------------------------- |
| Табло          | `--board`   | The page. One flat blue, edge to edge; white lettering.                               |
| Контур         | `--contour` | A shape on it, the same blue a step darker. Also a quiet block, a button, the footer. |
| Табелка        | `--plate`   | A calm sheet for long text and forms. Few and large, never a grid of small ones.      |
| the one shadow | `--cast`    | Hard, no blur, always down and to the right.                                          |

All other colour comes from the real screenshots. There is no accent colour. A project's `hue` is the main colour of its icon and is only for the app drawer: the word in its header and the glow under the project you point at (`accent(p.hue)`). Two projects may share one. An icon without a colour has `hue: 'none'`: a white word and a grey glow (`--dye: 0`).

**Write with the names, not the paints.** `--background`, `--foreground`, `--muted-foreground`, `--surface`, `--destructive` and `--control-line` (`bg-background`, `text-muted-foreground`...) mean the board's colours on the board and the plate's inside `[data-plate]` and dialogs. So a button, a link or a field works on both without knowing where it is. `tests/colours.test.ts` holds every pair to 4.5:1.

Separate with space or a change of paint. If a line is needed it is 3px or more. Corners: controls 3px (`rounded-control`); a screenshot keeps the corner of its device; nothing else is round.

## The Контур and the hanging

Every project names a `silhouette` from `src/lib/silhouettes.ts`. A new project starts with `box` until it has its own.

**A new shape**: one solid mass about 250 units tall, cuts 10 to 14 units wide, corners about 10, no thin lines. End a segment of the path at its lowest point (a wheel is four arcs, not two): `baseOf` reads the ends to stand it on the footer. Add `w`, `h`, the path `d` and two spots, `phone` and `wide`: where a screen hangs (`x`, `y`, `w` in the shape's units, `tilt` up to 3 degrees). It must read at 200px and at 64px with no label, and still read with the screen on it, so the screen covers less than half. `tests/board.test.ts` checks that every project has a shape of its own and that no screen covers more than half of the paint. Every path is in the page once, in `<ContourSheet>` (root layout); a `Silhouette` points at it with `<use>`.

```tsx
<Silhouette name={p.silhouette} className="w-16 text-contour" />   // the shape alone, in currentColor
<Hanging project={p} sizes="(min-width: 64rem) 40vw, 90vw" />     // the shape with its real screen on it
<Noun za={p.za} />                                                // the noun, painted to one width
<FlatScreen project={p} sizes="(min-width: 64rem) 28vw, 90vw" />   // the real screen, straight, no shape behind it
<BoardItem project={p} />                                         // one picture, the noun, the pitch and the actions; an <li>
<Plate as="section"><div className="shell">...</div></Plate>      // a sheet
```

- **`Hanging`** (`components/board/hanging.tsx`): the shape with its screen on it, for **one** thing on a page: the example in the hero, the cover of a project's own page, the lead proof beside a name. Never in a list: ten tilted screens on ten shapes are what made the site hard to read. Give it a width, the height follows. `sizes` is the width of the screenshot itself. `role`: `board` (default), or `cover` on the project's own page. `eager` for the one above the fold. No cover: the outline stays empty, on purpose. Put `data-hangs` on whatever should make it swing when pointed at. `phone={{ shot, sizes }}` hangs another picture on a phone; `phoneCover(project)` finds it. Only the picture that shows is fetched. Client work has no `phoneCover`: the board shows its window at every width, and the picture that flies must be the one that lands (`tests/content.test.ts`).
- **`FlatScreen`** (`components/board/flat-screen.tsx`): the screenshot straight, with the one hard shadow and nothing behind it, in a room of 16 by 10 that is the same for every project. For several projects that stand together and are compared. No screenshot: the shape stands in the room.
- **`Noun`** fills its container, or `--noun-w`. The face has a width axis, so `src/lib/stretch.ts` solves `font-stretch` on the server and nothing moves in the browser. A word too long for the narrowest letters is set smaller too (`fit`), so all 28 letters the schema allows stay in the blank. The face has one weight, so no word is opened past 125% (`WIDEST`), where its strokes start to look thin beside its neighbour: a short one is set up to a tenth larger instead. `tight` gives taller letters in the same room on a phone. For a noun on one line of your own, `nounStyle(za)`. Always with "онова за" before it, visible or `sr-only`.
- **`BoardItem`** is the only way to show a project in a list, and every item of a list looks the same. **One picture, never two**: its shape, or with `screenSizes` its screenshot. Screenshots are for the work for clients on the home page, where the look is the point; everywhere else the shape. Then the noun, the name when it adds something, the pitch with one short note (С Акаунт, Без Вход, За компютъра, or a Статус other than "На живо"), "Повече" and "Отвори" or "Свали". "Повече" covers the whole item.
- **`Plate`**: a full-width `<section>` by default, also `main` or `div`. Put a `shell` inside. A page whose last thing is a plate, or a shape standing on the footer, marks it `data-flush` so the footer comes right up to it.
- `src/lib/board.ts`: `heroProject` picks what hangs in the hero, the first own project with a screenshot. The rest of the home page is two plain lists in the order of the registry.
- **The tablet** (40 to 63.99rem): client work is one project per row with the words beside the screen, the apps stand three in a row. A project's hero takes its wide layout from 56rem.
- Never put `min-height` on a `container-type: size` box: when it decides the height, `cqh` inside is 0 and the screen is gone. Give the height to its parent.
- **The hero** says who and what in one headline, one sentence and two actions, with one hung example beside them. Its screen is as tall as the window leaves room for (`--most`), and in a low window the letters get smaller, so the actions stay clear of the app drawer's tab.

## The project page

`src/app/proekti/[slug]/page.tsx` and `components/project/`. The same page for both owners, in the same order:

1. **Hero** on the board: "онова за" and the noun at one width, the client or the product's name, pitch, the action, one line of facts. A download says for which systems it is and which file to take (`files`). No Статус when it is "На живо". The cover's shape stands on the edge of the plate below (`baseOf` in `lib/hanging.ts` finds its feet) and the screen may hang a little over it. On a tablet the words and the cover stand side by side, and the cover is never smaller than the same screen on a board (`e2e/motion.spec.ts`); on a wide screen the shape of a window goes on under the words on the left. On a phone a project with a phone capture (`phoneCover`) hangs that one, 52% of the page's width, with its shape made smaller and standing on the plate; a window without one stands straight across the whole width, with no shape behind it. No screenshot: the empty outline takes the whole room, on purpose.
2. **Plate**: "За какво ти е" for my own work; for a client the first half of its История, Задачата and Какво направих, with "Не е мое" in the next free place.
3. **Screens** (`screens.tsx`), straight on the board, never in wells. `screenRows` makes the rows: windows alone, on the left with their words on the right; phones up to three, all one size on one line, with their words under them. On a phone a phone's screen has its words beside it, and a window the width of the page has them under it; better for a window, give it `onPhone`, a phone's shot of the same page. The capture that already hangs as the cover on a phone is left out of the row there.
4. **Какво може сега**, client work only. The title comes from the Статус: a site that is not live yet says **Какво ще може**, and its abilities say "ще".
5. **Още онова за**: three `BoardItem`s with their shapes, in one row from a tablet up. Then the last word, with a shape standing on the footer: the action again, or "Искаш нещо подобно?" with "Искам сайт".

- **История** is `story` in the project's file, only for client work and instead of `body`. Write only what the client's site or repo shows: no results, no quotes, nothing about how the client felt. Each ability starts with who can do it, in bold.
- **`StickyCta`** (phones) offers what the page's last word offers: "Отвори" or "Свали", and on a client's page "онова за теб" with "Искам сайт". Something to install on a computer (`type: 'desktop'`) says "За компютъра" there. It watches `[data-cta="hero"]` and `[data-cta="closing"]`, so both must be there.
- **`Screenshot`** (`components/screenshot.tsx`) is the only way to show a picture. Always give it `sizes`, the width it is really shown at. The files are made before the build, so Vercel's image optimiser, which has a quota, is never asked; ESLint refuses `next/image`.
- **`waysIn(p)`** (`lib/ways-in.ts`) is the one place that decides between "Отвори" and "Свали", the best first. Another language names the button from `kind`.
- "Начало" in the breadcrumb goes to `/#<slug>`, the project's own place on the home page, so a screen that flies back lands in view.

## The index

`/proekti` (`components/index/`): one row per project, clients first. The light shapes and the nouns, all painted to one width, are two straight columns to run down with your eyes. No lines and no table: space parts the rows and the one you point at is painted. "Повече" takes the whole row to the project's page; "Отвори" or "Свали" lies on top. Under the rows stands **Какво ново** (`whats-new.tsx`): at most four dated lines from `news`, none older than 90 days, so the page is built again once a day (`revalidate`). The page ends as a client's page does, with "Искаш нещо подобно?" (`AskForSite`).

## Type

- **Science Gothic** 800 (`font-display`): nouns, headings, big buttons. A 25KB cut with only our letters, in their Bulgarian forms (`src/fonts`). Set the width with `font-stretch`: 84% for headings, 100% for the name. On a phone a section heading (about 35px) is clearly bigger than any noun under it. Nothing smaller than about 16px.
- **Sofia Sans** for everything you read.
- Sizes are in rem. Past 1440px the root grows with the screen, so the board does too.

## Buttons and links

`<Button>` or, for links, `className={buttonVariants({ variant, size })}` (`components/ui/button.tsx`). The classes behind them (`.btn .btn-primary`) work in plain markup too.

| Variant             | Use                                                                                      |
| ------------------- | ---------------------------------------------------------------------------------------- |
| `primary` (default) | The strongest contrast on the ground: white on the board, ink on a plate. One per group. |
| `secondary`         | A quieter solid block. The other thing, and "Отвори" in a list.                          |
| `quiet`             | A heavy underlined word. The third thing, and "Повече".                                  |
| `danger`            | Deletes something.                                                                       |

- Sizes: default 44px; `lg` 52px, 60px from a tablet, in the display face; `sm` looks 36px and takes a 44px touch; `icon` 44px square and needs a name. Pressing moves a button into its shadow.
- Focus is the global 3px outline. Do not restyle it.
- "Отвори" opens the project where it lives, **"Свали" is the only word for a download**, "Повече" goes to its page. In a list, add the project in `sr-only` text.
- **"Искам сайт"** is the one way to ask for work: `siteRequestMailto` from `src/lib/contact.ts`, always `primary`. `mailto` is the plain address.
- Inline links: `link-prose` in running text, `link-quiet` in navigation and lists.
- `<Input>` (`.field`): 52px, a plate wherever it stands, label above, error below. Never placeholder-as-label. An empty required field is answered in the browser, in our words, before anything is sent; after an error, focus goes to the field it is about.
- The Google button on Вход is the one button off the tokens: Google's own fill, edge and text colours (`GOOGLE` in `vhod-form.tsx`).
- Add components with `npx shadcn@latest add`, then move them onto these tokens before use; never ship a shadcn default.

## Header and footer

- **Header** (`site-header.tsx`): sticky, painted like the board, 56px (`--header-h`). Wordmark, Проекти, За мен, English (from a tablet up; on a phone it is in the footer), then the Акаунт slot: "Вход" signed out, a disc with your initial and "Акаунт" signed in, one width in both. The current section stands on a thick bar and has `aria-current`. One line from 320px up, every target 44px, never a hamburger. With text at twice its size on a phone it wraps onto more lines and nothing leaves the screen.
- Because it is sticky: `html` has `scroll-padding-top`, so anchors and focus land below it (WCAG 2.4.11). A sticky bottom bar must add matching `scroll-padding-bottom`.
- **Footer** (`site-footer.tsx`): the site map, in the colour of the shapes. The dictionary line (not on a phone), every project from the registry, Всички проекти, За мен, Вход or Акаунт, In English, the three legal pages, then email, GitHub, LinkedIn in that fixed order. On a phone and a tablet every link is 44px tall, and the lists run like text; on a tablet beside their headings. A page that defines the name itself (`/za-men`) marks that element with `data-definition`, and the footer leaves its line out there.
- On `/en` both have words of their own (`EnglishNav`, `EnglishFooter`). `<InLanguage bg en>` (`components/language.tsx`) picks by the path.
- Layers: `--z-drawer-trigger` 35, `--z-header` 40, `--z-dialog` 50, `--z-skip` 60. Nothing else gets a z-index above 1.

## За мен and the English page

`src/app/za-men`, `src/app/en`, and what they share in `src/components/about/`.

- They are **one pair**: hreflang on both and in the sitemap (`languagesOf` in `lib/seo.ts`). The home page is outside it on purpose, so an English phone in Bulgaria still gets the apps.
- `<Html>` (`components/language.tsx`) sets `lang` on the document from the path. Anything Bulgarian on `/en` carries `lang="bg"`; a test looks for what does not.
- `/en` says about a project only what is in its own `en`: what it is the thing for, one honest line, the client's name in Latin letters, and what its picture shows (`alt`). A test asks every client with a cover for them.
- `PaintedName`: a name on two lines of one width, solved on the server. `Proof`: a screenshot with words under it, straight; `hung` on its shape for the one beside the name. `Entry`: "онова за" as a dictionary has it, beside the shape of the thing its example asks for. That shape is never named and is no project's, so it is not in `lib/silhouettes.ts`.
- Each has its own `opengraph-image.tsx`, with his name. The letters behind “Искам сайт” and “Write to me” (`lib/contact.ts`) are the visitor's own: stems to finish, never questions put to him.
- No portrait and nothing instead of one. The name, the work and the first person do it.

## Вход, Акаунт and the legal pages

The pages you use or read. `src/components/board/sheet.module.css` is their one layout: the board keeps the title and the way around on the left (`--rail`), and one plate with the form or the text runs off the right edge down to the footer. On a phone the plate takes the full width.

- Calmer than the rest: no hangings, no motion. Rows are solid blocks with 3px of the plate between them, never a hairline.
- **Вход** lists what one Акаунт opens by its shapes; the one you are on your way to is painted white. What changes in the terms stands under the line that says you accept them.
- **Акаунт**: the open tab is of a piece with the plate.
- **Legal pages**: 60 to 75 characters a line. The contents stay in sight from a laptop up and mark the section you are in where the browser can (`:target-current`, no JavaScript); on a phone they fold away.

## App drawer

`src/components/app-drawer/`. Every project one tap away, on every page, and what the installed hub starts in. Mounted once in the root layout, outside header, main and footer. Its data is `drawerGroups(projects)` (`src/lib/app-drawer.ts`): Мои, then За клиенти.

- **The one place that plays, and the one thing made of glass.** Everywhere else motion is fast and rare and surfaces are opaque. The drawer is a launcher, opened for a second at a time, and it is allowed to be lively: a pane of deep blue frosted glass in the board, a springy entrance, a glow under the pointer. The licence stops at the sheet and its tab; nothing of it goes on a page. No rainbow: the only colour on it is the icons and the one project you point at.
- **The tab**: the lip of the pane on the bottom edge, with "Приложения" in the display face and, where there is a mouse, "Ctrl K" in plain text. Frosted like the sheet (`--tab-glass`), a 3px rim along the top (`--rim`), a heavy white grab bar on the rim (`.grab`, the sheet's `.handle` too) and the hard `--cast` shadow. It looks 36px tall (`--drawer-trigger-h`) and takes a 44px touch; `--drawer-trigger-bottom` is what a phone's home bar adds under it. Tap it or pull it up. On `/en` it says "Apps", with "(in Bulgarian)" in its name for a screen reader, and the sheet says the same in one line of English.
- Because it covers the bottom edge: `html` has `scroll-padding-bottom` from the same two tokens, and the footer's bottom padding ends its last line above the tab. Anything new at the bottom edge uses them too.
- **One thing at the bottom edge.** `StickyCta` (`project/sticky-cta.tsx`, phones only) marks itself `data-sticky-cta` and, while up, `data-shown`. The tab steps down out of view for as long as both are there. A new bottom bar does the same or the two will stack.
- **The sheet**: the same pane pulled up, a Radix dialog on `--z-dialog` over a scrim thinner than a dialog's (`--drawer-scrim`). It stands on the bottom edge at every width, the whole of a phone's and 32rem in the middle from there up, and casts a hard shadow to its right. `.sheet[role='dialog']` renames the colours for what stands on it: `--foreground` is the board's white, `--surface` a lighter block for secondary buttons. Four icons across, the за-фраза under each, never broken inside a word. The mark, the group titles (display face) and the first icon of a row share one left edge; the blank, the word "Подреди" and the X end on the right edge of the last icon. Its marks are square blocks of 3px corners: "Ново" in white, on the top edge of the tile and clear of the shape, the pin and the "does not open here" mark in the colour of the pane.
- **The glass**: each surface is `--pane` with some of it taken away (`--sheet-glass`, `--tab-glass`, and `--head-glass` laid on top behind the header) over `backdrop-filter: var(--drawer-frost)`. `.light` adds a fine grain and a glow under the pointer in the hue of the project it is on. Text on glass is `--foreground`, never quieter: there is no telling what the page behind is. `tests/app-drawer.test.ts` reads the pane and the amounts from the stylesheet and puts every colour a page can show behind them: text keeps 4.5:1 and the coloured за-фраза in the header 3:1. Change an amount and run it. Without `backdrop-filter`, or with `prefers-reduced-transparency: reduce`, both surfaces are plain opaque `--pane`.
- **Large text**: the header and the bar wrap, buttons to a line of their own, and a tile is never wider than its column.
- **The blank**: the header reads "онова за" and a rule as wide as what is left of the line. Point at a project (a mouse over it, a finger on it, the keyboard's focus) and its за-фраза fills the blank in its `--tint`, set as wide as the blank by the width axis like the nouns on the board; the icon steps forward and the rest step back. For the eye only (`aria-hidden`): each link already says its whole phrase. One too long even at its narrowest is scaled to fit, never cut. The noun and what you type stand in one grid cell of a steady height, on the baseline of "онова за", with the rule under them.
- **No header for a finger** (`not all and (hover: hover) and (pointer: fine)`, by the pointer and not by the width): nothing hovers there, so the blank would stand empty and push the icons down. The header folds away, its words stay as the name of the dialog, and the X stands on the line of the first group's name (`close` in `shelves.tsx`). It comes back while the field is in use, for keys on a tablet, and in Подреди, where "Готово" stands in it.
- **Focus and the trap**: a node that disappears while the focus is on its way from one project to the next makes Radix pull the focus back to the sheet. So what the focus pointed at goes `BLUR_MS` later (`app-link.tsx`). Do not remove anything on `blur`.
- **Arriving and leaving**: the sheet rises with a small bounce on a spring of its own, the icons arrive one after another (the last few opened ride in on the sheet), and a project that opens spreads its colour over the sheet from its icon. All of it sits inside `prefers-reduced-motion: no-preference`; with motion reduced the sheet and the icons simply stand there.
- **Opening is fast because styling it is cheap.** The row of the last opened comes in two steps: its words with the sheet, its icons and links right after (`useDeferredValue` in `shelves.tsx`), so pins and recents cost next to nothing. Radix makes the browser style the sheet twice as it opens, so two things stay out of it: container queries (the sheet knows its width, `--w`) and custom properties that differ from icon to icon above the tile (they are inherited, and then no two icons share a style).
- Drag it down by the handle, the header or the grid (while the grid is at its top) to close it. Whatever follows a finger moves through `style`, never through state.
- **`ProjectIcon`** (`project-icon.tsx`): the project's own Икона, the one in its browser tab or on the home screen, so the drawer looks like the phone it stands in for. The Контур stays on the board. One file per project, `icon.png` beside its `index.ts`: 192x192, opaque, colour to every edge, because the tile cuts the corners (one squircle for all) and a phone cuts its own for a shortcut. An icon with no ground of its own (a round logo, a drawing) stands on white or on its own ground colour. `tests/project-icon.test.ts` holds the files to that. When a project changes its icon, change the file here too. The tile adds a thin edge of light, so a black icon does not sink into the glass, and a plain dark shadow; no hue. `use-icons-ahead.ts` fetches them all (55 KB) once the page is idle, so the drawer never opens on empty tiles. Whatever holds the tile can set `--project-icon-size`, and raise `--project-icon-lift` from 0 to 1 to lift it.
- **What it remembers** (`src/lib/drawer-memory.ts`): pins, the last four opened and the news you have seen, in `localStorage`, versioned and checked on read. It is read once, as the drawer opens, so nothing changes under a finger. A new key is a line on `/poveritelnost` too; a test holds the page to the list.
- **Order**: Закачени, Последно отваряни (smaller, and only what is not pinned), Мои, За клиенти. A project stands once among the pins and the groups.
- **Подреди** (`arrange.tsx`, loaded when asked for): the same grid, with projects to press instead of links. A press pins and lifts; a lifted one moves with the arrows, the two buttons in the bar or a drag, so nothing needs a drag (WCAG 2.5.7). A pinned project leaves its outline at home. A pin follows a finger at once, the rest wait for a short hold so the grid still scrolls, and only the handle and the header close the sheet from here. "Готово" stands in the header and never scrolls away. "Подреди" stands beside the first group it can arrange, never beside Последно отваряни. In the bar the name of the lifted one never breaks inside a word: below 390px it has the line to itself. The line at the foot says how to pin, move and unpin; the arrows are mentioned only where there is a mouse and keys, the hold only to a finger.
- **The keyboard**: Ctrl K (⌘ K) opens it; `use-open-key.ts` says why not a bare key. The blank in the header is a real field: letters go to it from anywhere on the sheet, Enter opens the first match, arrows walk the grid, Tab goes through every project, Escape goes back one step at a time. A finger passes through the field, so a phone's keyboard never comes up by itself. The key is on the tab only where there is a mouse.
- **Search** (`src/lib/drawer-search.ts`): за-фраза, name and slug first, then `search` in the project's file: what people would type for the thing, in Bulgarian and English, only what it really does. Latin letters find Cyrillic however people write it ("kuhnyata", "kuhnqta", "jilishte", "6kaf"). "онова за" is left out of both sides, so on its own it picks nothing and the whole grid stays. One letter finds only what is called something with it.
- **Back** (`use-back.ts`) goes one step back in the drawer you opened, like Escape, and leaves the page alone: `CloseWatcher` takes a phone's back button and gesture, and where there is none, or in a computer's browser, a step back between two pages the router went between is called off through the Navigation API. Out of the site, or over a full page load, the browser does not let it be called off, and Back leaves. Nothing is pushed into the history. A launcher that opened by itself leaves Back to the phone.
- **Contrast themes** (`forced-colors: active`): shadows, glass and light are gone there, so the sheet, the tab, the tiles, the marks and the buttons of the drawer get borders in system colours, and the project you point at a line under its word.
- **Ново**: a word on the icon and in the link's name, for `news` you have not been shown. Nothing is new on a first visit.
- **Shortcuts** of the installed hub go through `/otvori/<slug>`, because a manifest only takes addresses of its own.
- A live project opens where it lives, in a new tab. One that is not goes to its page, and carries a small corner mark that says why (for the computer, or not out yet); the word is in the link's name.
- **Launcher**: `/?drawer=1` (the manifest's `start_url`) or an installed hub opens the drawer as the page starts, fills the phone, and has "Към сайта" at its foot, by the thumb, in place of the X, so the blank keeps its room (at least 110px on a 360px phone). There is always exactly one way out. The query is cleaned off the URL; `sessionStorage` keeps a reload from opening it again.

## Bulgarian text

- Headings: `text-wrap: balance`, never hyphenated. The за-фраза, names, buttons and domains are never hyphenated (`hyphens-manual` if one sits inside a `<p>`). A person's name in running text goes in `<Name>` (`components/inline.tsx`).
- Running text (`p`, `dd`, `figcaption`, `article li`): `text-wrap: pretty`, `hyphens: auto` with `hyphenate-limit-chars: 8 4 3`. This is global.
- An address (a domain, an email): class `address`, which may break anywhere.
- We design from 360px, and everything still works at 320. `e2e/smoke.spec.ts` fails on any sideways scroll at either.

## Motion

Motion explains the board. Transform and opacity only, except one word that opens to its width. Tokens: `--dur-press`, `--dur-hover`, `--dur-hang`, `--ease-out` and the one spring, `--spring`.

1. **Lift and hang.** A screen carries `cover-<slug>` through a page change: `lift` onto its page, `drop` back on its outline (durations in `globals.css`). `board/flight.ts` puts one `transform` of its own in place of the browser's animation of that name (changing its keyframes does not hold in Chromium): the screen comes off its nail, is straight for the middle third, comes to the new nail from above, drops onto it and swings to rest. The compositor plays it, so a busy page does not stop it. Nobody waits for it: a scroll or a press sets the screen down at once, and a press on the header or the drawer's tab, which are pictures meanwhile, is made again.
   - It is never smaller where it lands. `.measured` in `project.module.css` sizes the cover after the largest place a screen hangs (the hero, the client work on the home page, `Proof`) and gives the plate below the room the cover hangs over. Make a screen larger somewhere and `e2e/motion.spec.ts` tells you to make the cover larger.
   - It is one picture all the way: the hero and the project's own page hang the same `phoneCover` on a phone, so the screen only grows or shrinks.
   - Only the project whose link you press, or whose page you leave, flies (`board/hung-screen.tsx`). The other screens the two pages share get no picture of their own, so nothing crosses over it.
   - The page that was left fades in 130ms on top of the new one, which fades in live from under it (`src/app/template.tsx`). The old picture is the browser's one screenful of the root, which React hides and `globals.css` shows. Never wrap a page in a `<ViewTransition>`: the browser would photograph all of it. `page-in` starts at 0.01, not 0, or the screen in the air is empty.
   - The browser's Back button does not animate. Between pages with no screen in common the new page only fades in.
2. **The first hang.** On the home page the example's screen drops onto its outline once, in CSS (`hero.module.css`). Then nothing moves by itself.
3. **Pointing** at a hanging with a mouse lets it swing from its top edge, once (`board/nail.tsx`). It is let go, not held: leaving does not stop it, and it cannot be started over while it swings. It is an animation started by `pointerenter`, never `:hover`, which would drop it in one frame.
4. **Pressing** a control moves it into its shadow.

Never: reveal on scroll, loops, autoplay, motion on blocks of text. Every `transition` and `animation` goes inside `@media (prefers-reduced-motion: no-preference)`; the global reduce block is the safety net, not the plan. That block does not reach what `element.animate()` starts, so code asks `matchMedia` first (`nail.tsx`) or takes its duration from the stylesheet (`flight.ts`).

### Forced colours

Windows high contrast takes our paints and shadows away. Buttons get an edge, a shape on the board becomes an outline. Look with `forcedColors: 'active'` in Playwright.

### View transition names

| Name                 | On                                                              |
| -------------------- | --------------------------------------------------------------- |
| `cover-<slug>`       | the screen of a `Hanging` or `FlatScreen` (set by `HungScreen`) |
| `site-header`        | the header, so a lifted screen passes under it                  |
| `app-drawer-trigger` | the app drawer's tab, for the same reason                       |

A name must be unique on a page: one hanging per project, and never one for the project whose page it is beside its cover. The home page shows no screen twice: the hero has an app's, За клиенти has the clients', and the apps under them are shapes.

## Before you ship a page

1. Light and dark, 1440 and 390 wide, plus one look at 360 and at 320.
2. Would it fit any other developer's site unchanged? Then it is not ours.
3. `pnpm run ci:preflight`, then `pnpm exec playwright test e2e/smoke.spec.ts e2e/redirects.spec.ts e2e/app-drawer.spec.ts`.
