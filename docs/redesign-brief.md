# Табло: the December 2026 redesign brief

What every builder builds against and every reviewer grades against. Research: `docs/research/08-structure-and-features.md`, `docs/research/09-look-and-motion.md`. Where this file and an older doc disagree, this file wins.

## The cleaner version (owner, 2026-12-26)

The owner likes the look and finds the pages "very busy and crammed with information and images". He wants "a single flow", so that a visitor understands what the page is about, which projects are his and which are his clients'. Where the text below disagrees with this section, this section wins:

- **Home** has four sections: the hero, За клиенти, Моите приложения, contact. Какво мога and Кой прави това are now one or two sentences in the contact and the hero, with a link to За мен. Какво ново stands on `/proekti`.
- **The hero** has a headline one can read ("онова за малките и големите неща") and one hung example. The row of shapes to pick from is gone.
- **One picture per project.** Client work shows a straight screenshot, the apps show their shapes. A shape with a tilted screen on it is kept for one thing on a page. Sizes in a list are equal, sides do not alternate. This replaces "Vary the size of what hangs" and "alternating sides".
- **Project pages**: the screens line up, and the related projects are shapes.
- **За мен and `/en`**: one hung proof beside the name; За мен links to the client work on the home page and does not show it again.
- On a phone a client's window stays a window (it replaces `hangsOnPhone` for client work), so it is the same picture on the board and on its page.

The paint, the lettering, the shapes, the drawer and every settled Decision below stay.

## The drawer's icons (owner, 2026-12-31)

The drawer shows each project's own icon, not its Контур: the owner found the painted shapes hard to tell apart there. The shapes stay on the board. Where the text below says otherwise, this wins.

## Why

The site is the entry to one person's work: a marketing page and CV that wins paid client work, a showcase of apps anyone can use, and the owner's own launcher (the app drawer). The owner finds the soft look generic: "steer away from the generic AI look of the rounded corners with simple borders". He wants it polished and interesting, with better colour and motion.

## Settled Decisions (owner, 2026-12-22). Do not reopen, do not mark down

1. **Direction: Табло**, a workshop tool board where each tool's outline is painted on the wall. "The name is missing. The shape is not."
2. **Blue** paint. Light theme: a mid enamel blue with white lettering. Dark theme: a deep shade of the same blue.
3. **The site says clearly that it takes paid work.** Client work comes before the apps on the home page. This replaces the earlier rule against such claims.
4. Contact is **email only** for now. "Искам сайт" opens an email with a few questions filled in. No phone, no Viber, no form, no price, no promised reply time.
5. Bulgarian site plus **one proper English page** (`/en`).
6. In scope: client stories, launcher features in the drawer (pins with reorder, recents, keyboard), "Какво ново". Out of scope: work history, CV timeline, PDF, tech stacks, blog, now page, form.
7. Still settled from before: the drawer stays and stays frosted glass with lit icon tiles in each project's own hue; no rainbow, no surface mixing several project hues; slim sticky header, never a hamburger; no portrait; related projects before the closing CTA and a sticky CTA on phones; Акаунт and Вход behaviour, URLs, redirects, legal text and JSON-LD facts do not change unless this brief says so.

### Settled during the rounds (lead, not the owner)

- Home height: up to 5,650px at 1440 and 5,100px at 390 (24px of board between two projects on a phone). Client work hung large on a phone matters more than the old 60% target.
- The drawer's lit tiles stay, each in its own hue. The glyph on a tile is the project's own Контур, so one project has one shape everywhere.
- "Мога" and "може" are for what works today. A client site that is not live yet speaks in the future ("Какво ще може").
- The site promises only what every past job shows. Staff updating their own site is offered, not promised.
- English on a phone: a visible link near "Кой прави това" on the home page is enough. The phone header stays Проекти, За мен, Вход.
- The hero shows both kinds of work: at least one shape in its row is a client's.
- Works from 320px wide; designed from 360.
- Lift and hang: in the air the screen is straight (rotation passes through 0), then it hangs again on its own page with that page's tilt. It never lands smaller than it left, at any width.
- On a phone a client's name for its work is at least as big as an app's, and a section heading is clearly bigger than both.
- One folder and one line really adds a project: no other file has to change except the shape's path.
- **A tablet (640 to 1023px wide) has its own composition**, neither a stretched phone nor a shrunk desktop. Projects share rows, words stand beside what they describe, and no row leaves more than about a third of the board empty by accident. The home page is at most 4,800px tall at 768, measured after a real scroll, and 5,000px at every other width from 640 to 1023, with no jump over 600px between 1023 and 1024. Between 640 and 767 (a phone on its side) it may stay simpler.
- On a phone an app whose cover is a desktop window hangs a real phone capture of the same page instead (`hangsOnPhone`), so its words can be read. Home may be 5,450px at 390 for this.

## The look

**One governing object: the painted board.** It replaces the card grid; it does not decorate it.

- **Board.** The page itself is flat paint, one blue, edge to edge. No gradients, no grain, no pegboard holes, no hooks, no screws, no wood.
- **Контур (silhouette).** Every project has one: a solid shape of its object, painted in the same blue a step darker. receipt (сметката), pot (кухнята), cup (кафето), people or a customer card (клиентите), house (имотите), tent (къмпинга), microphone or speech shape (приказките), cake pop (кейк попсовете), armchair (мебелите), and something that says kindergarten (детската градина). Drawn for us as one family of SVG paths, not a stock icon set: one mass, no thin lines, same corner radius and cut width, same optical weight, each readable at 200px with no label. Data-driven: a new project names its silhouette the way it names its icon.
- **Hanging.** A real screenshot hangs on its silhouette in its true proportions, rotated at most 3 degrees, with one hard offset shadow from one light direction. It covers less than half of the silhouette so the object still reads. No device mock-ups, no browser bars, no wells. A project without a screenshot keeps an empty outline: that is a feature.
- **Plate.** Long text and forms sit on a plate: a near-white (light) or near-black blue (dark) full-width band or large sheet, so reading and typing are comfortable. Few and large, never a grid of small ones.
- **No** bordered boxes, cards with a hairline and a soft shadow, pills, chips, status dots on everything, eyebrow labels, 01/02/03 numbering, monospace for flavour, or an arrow on every link. Say a status only when it is not "На живо".
- **Corners**: controls 3px. Screens keep a small real-device corner. Nothing else is rounded except the silhouettes.
- **Buttons** are solid and square-shouldered: the primary is the strongest contrast on whatever it stands on, the secondary is a heavy underlined word or a solid quieter block, never an outline pill. 44px targets.
- **Lines**: separate with space or with a change of paint. If a line is needed it is thick (3px or more), never a hairline.
- **Type**: Science Gothic (Google Fonts, `wdth` 50 to 200, heavy) for nouns, headings and buttons if it earns it; Sofia Sans for everything read. Needs `lang="bg"`. The width axis is a tool: a noun may be stretched to the width of its silhouette or its blank, solved on the server or in CSS, never by a layout shift. English text set in it is fine. Drop Sofia Sans Extra Condensed and Overpass Mono from the pages if nothing uses them.
- **Colour**: board, silhouette, ink (white on light board), plate, plate ink, and at most one small warm signal colour for the things you act on, if it is needed. Project hues appear only in the drawer's icon tiles and in screenshots. Compute contrast: text at least 4.5:1, non-text edges that carry meaning 3:1. A silhouette is decoration and its noun always stands beside it.

**Scale and surprise.** Compose, do not tabulate. Vary the size of what hangs, let shapes run off the edge or behind a heading, use the full width of a 1440 screen. At 390 one project per row, alternating sides, and the home page no longer than 60% of the present 7,300px. Test the result: if it would fit any other developer's site unchanged, it is not ours.

## Motion

Motion explains the board. CSS, View Transitions and small client code only; no animation library.

1. **Signature: lift and hang.** Press a project: its screen lifts off (rotation goes to 0, it grows) and becomes the cover of its page. The empty outline stays on the board. Coming back by a link, the screen drops onto its outline with one small spring. The browser's Back button does not animate (Next limitation) and must simply look right.
2. **Hero: the blank.** One play on load, then only when the visitor picks (see Home).
3. **Pointing at a hanging**: it swings a degree or two from its top edge and settles, like a thing on a nail. Transform only.
4. **Pressing** a control moves it into its shadow.
5. The drawer keeps its own spring.

Never: reveal-on-scroll for every section, anything looping, auto-advancing content, motion on text blocks. Springs through `linear()`. `prefers-reduced-motion: reduce` shows end states at once. Transform and opacity only, except a one-off width change of one word.

## Structure

### Home, in this order

1. **Hero.** Huge "онова за" and then a blank that holds a painted outline instead of a word: the shape is there, the name is not. The first project's screen drops onto the outline once and its noun appears. A small row of the silhouettes lets you hang another one; no autoplay, no timer. The accessible H1 stays the plain phrase the e2e test expects ("онова за малките полезни неща"). Lede in the first person: his name, София, that he makes small apps and makes sites to order. Two actions: "Искам сайт" and "Виж приложенията".
2. **За клиенти.** The three client projects, hung large. Client name, what the site lets people do, the way to its story, the live link where there is one.
3. **Какво мога да направя за теб.** Three concrete jobs taken from work already on the site, each pointing at its proof: a catalogue people ask for a quote from; ordering that ends in a Viber message; a site the staff update themselves. Then how it goes, in a few plain sentences without invented terms, times or prices. Then "Искам сайт".
4. **Приложения.** All own apps, hung on one continuous board, sizes varied, each with "Отвори" or "Свали" and a way to its page. Needing an Акаунт, working without Вход and being for the computer are words beside the app; the Акаунт facts shrink to one line with Вход.
5. **Какво ново.** At most four dated lines from `news`, newest first, only ones under 90 days old. The section disappears when there are none.
6. **Кой прави това.** Two or three first person sentences, link to За мен.
7. **Contact**, then the footer.

### Project pages

Own work: the H1 phrase, pitch, action, the hung cover large on its silhouette, "За какво ти е" on a plate, the other screens, related, closing, sticky CTA on phones.

Client work is a story, from optional structured fields, each block left out when empty: **Задачата** (what was missing), **Какво направих** (three to five concrete things, and what was not mine), captioned screens, **Какво може сега** (abilities one can check, never results), "Искаш нещо подобно?" with "Искам сайт". Draft from what the client's repo and live site show. No metrics, no quotes, nothing about the client's feelings or problems that the sources do not say. Mark every sentence the owner must confirm in the hand-back.

### /proekti

Still the dense list of everything, still fast to scan, in the new language: rows with a small silhouette, not a bordered table.

### /za-men and /en

За мен sells the person without a portrait and without invented facts. `/en` is a complete English page for recruiters and foreign clients: who, what he makes, the client work and apps with one honest English line each, contact. `lang="en"`, hreflang both ways between `/en` and `/za-men` or `/` (choose and explain), in the sitemap, linked from the header or footer and from За мен. Its за-фрази stay Bulgarian with a gloss.

### Drawer

- **Pins**: pin and unpin a project, pinned ones come first in their own group, reorder by drag and by keyboard, all with one obvious way in ("Подреди") and not a hidden long press only.
- **Последно отваряни**: one short row (up to 4), only after there is something in it. The main grid never reshuffles.
- **Keyboard**: a key opens it from anywhere outside a text field, typing filters (Bulgarian and Latin spelling), Enter opens the first match, arrows move. The key is shown to people with a keyboard.
- **Ново**: a mark on a project whose `news` is newer than your last visit to the drawer. The word is in the accessible name.
- **Manifest shortcuts** for up to three apps through same-origin redirect routes on the hub.
- State lives in `localStorage` only, survives blocked storage, never shifts layout on hydration, and is disclosed on `/poveritelnost` in the existing pattern (`src/lib/legal.ts`, not material).

## Copy

Bulgarian, "ти", plain and concrete, no em or en dashes (`tests/dashes.test.ts`). First person for the owner. No hype, no filler, no metrics, nothing invented. "Отвори", "Свали", "Повече" keep their meanings. The accessible name of every link names its project.

## Engineering

- Read `node_modules/next/dist/docs/` before using a Next API. Server Components by default. Static pages. Keep Clerk off public pages.
- Never hard-code a project in JSX.
- Tests change only when this brief changes the behaviour they describe; say which and why. Never weaken an accessibility, overflow, contrast or console check.
- Delete what you replace. `knip` must pass.
- Never print or commit secrets.

## Hard gates

`pnpm run ci:preflight`; `pnpm run test:e2e` (all projects, Clerk ones too when keys are present); zero console or page errors; no sideways scroll at 360; axe clean in light and dark; LCP on the home page under 2.5s and CLS under 0.05 in a throttled local production run.

## Areas and the 8/10 bar

| Area              | 8 means                                                                                                                              |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Art direction     | Unmistakably this brand; none of the tells in research 09 section 1; the ten silhouettes read as one family and each is recognisable |
| Home              | A stranger can say in 5 seconds who, what and how to hire; every section earns its height at 1440 and 390                            |
| Projects          | Project pages, stories and the index are clear, honest and as well composed as the home page                                         |
| About and English | A client or recruiter gets what they need and a way to write in under a minute                                                       |
| Drawer            | Pins, recents, keyboard and ново work by touch, mouse and keyboard, and nothing about launching got slower                           |
| Motion            | The signature moments feel physical, never delay a task, and hold 60fps on a mid phone                                               |
| Quality           | Accessibility, both themes, 360 to 1920, performance, code that the next project can be added to with one folder and one line        |
