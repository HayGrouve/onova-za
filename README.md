# онова за

Everything Цветомир Цеков makes, in one place: apps big and small for everyday problems and websites for clients. Each project is named by what it is for: онова за сметката, онова за кафето, онова за мебелите.

Next.js 16 (App Router, all static), Tailwind v4, shadcn/ui, Science Gothic and Sofia Sans. No backend.

## Develop

```bash
pnpm install
pnpm dev            # http://localhost:3000
pnpm ci:preflight   # format, lint, types, knip, tests, production build
pnpm test:e2e       # Playwright smoke + axe (run pnpm test:e2e:install once)
```

`NEXT_PUBLIC_SITE_URL` sets the canonical origin (defaults to `https://onovaza.com`).

## Add a project

```bash
pnpm new:project onova-za-kuhnyata "кухнята"
```

This writes `src/content/projects/<slug>/index.ts` and puts the project first in `src/content/registry.ts`. Then, in this order:

1. **Words.** In the new file replace every `TODO` and the `todo` in `en.za`: `name`, `pitch`, `description`, `en.line`, `search` (what people would type to find it in the app drawer, Bulgarian and English, only what it really does) and `body.about` (20 to 70 words). `src/lib/project-schema.ts` explains each field.
2. **Facts.** The scaffold guesses an own app that is still being built. Set `type`, `status`, `topics`, `years` and `links` to what is true. A download also needs `files`. When `{name}: {pitch}` is longer than 51 characters, write a shorter `seo.title`: what people would search for.
3. **Shape.** Draw its Контур in `src/lib/silhouettes.ts` (`docs/design-system.md`, "A new shape") and name it in `silhouette`. It stands on the bottom edge of its box. The build refuses `box`, the shape it starts on.
4. **Icon.** Save the project's own icon, the one in its browser tab, next to the new `index.ts` as `icon.png` and uncomment its two lines. It is 192x192 and opaque, with colour to every edge and no rounded corners of its own: the app drawer cuts them (`docs/design-system.md`, `ProjectIcon`).
5. **Screenshots.** Take them with `pnpm capture`, save them next to the new `index.ts`, the first as `cover.webp`, and uncomment the `cover` import and block. Nothing worth showing: delete both.

   ```bash
   pnpm capture https://kuhnyata.onovaza.com src/content/projects/onova-za-kuhnyata/cover.webp --frame browser
   pnpm capture <url> <out.webp> --frame phone [--dark] [--wait-for <selector>] [--full] [--storage <state.json>]
     [--click <selector>]... [--top <selector>] [--clip <selector>]
   ```

   `browser` is a 1440x900 window, `phone` a 390x844 phone at 2x (780x1688). Motion is off and fonts and the network settle before the shot. `--wait-for` waits for a selector, `--full` takes the whole page and `--storage` loads a Playwright storage state for pages behind Вход. `--click` clicks a selector (repeat it for several clicks, in order), then `--top` scrolls a selector to the top edge so no line of text is cut there, and `--clip` shoots only one selector's box. Mind sticky bars: they can cover what is under them. Add more shots as `screens` (up to 4) with a caption each; a desktop window that cannot be read on a phone takes a phone shot of the same page as `onPhone`; demo data says so in the caption, and nobody's real data goes in a shot.

   The pages never serve these files as they are: `next dev` and `next build` first make each one in up to nine widths (`scripts/screenshots.mjs`, 0.1s a file, only what is new). Nothing to run, nothing to commit. A shot added while `next dev` runs shows whole until you start it again.

6. **Work for a client** only: `owner: 'client'`, `client`, `en.client`, and the commented `story` instead of `body`. In `src/content/registry.ts` move its line down to the client work, live before building.
7. **On a subdomain of onovaza.com** only: add its name in `next.config.ts`, to `moved` if it uses the Акаунт (then set `akaunt` too) and to `hostedElsewhere` if not. On `/poveritelnost` it gets a section of its own if it keeps anything about people (`src/content/legal/`, with its terms on `/usloviya`), or its address in "Проектите" if it does not.
8. **Check.** `pnpm format` first. `pnpm build` names the slug and every field that is not ready; `pnpm ci:preflight` runs that and the tests. Then look at the home page, the project's page and the app drawer, light and dark.

Nothing else: the project is on the home page, the index, in related projects, the app drawer, the sitemap and the structured data, and it has its own OG image.

`hue` is the main colour of the project's icon (OKLCH degrees, anything outside 270 to 320), or `'none'` when the icon is black, white or grey. It colours the word and the glow in the app drawer. The scaffold starts on the allowed one farthest from every other project's (`scripts/pick-hue.mjs`); every allowed hue keeps its contrast.

How it stands on the home page comes from the data: `owner` decides between За клиенти and Моите приложения. Client work shows its `cover`, a straight desktop screenshot; an app shows its `silhouette`, and its `cover` hangs on its own page. `cover.frame` says how much room a screenshot takes. An app's desktop window is too small to read on a phone, so its page can hang a phone capture there instead: `onPhone` on the `cover`, or `hangsOnPhone: true` on one of its `screens`. The order in `src/content/registry.ts` is the order everywhere, and the first app with a screenshot hangs in the hero.

Slugs use the official Bulgarian transliteration (`kuhnyata`, not `kuhnqta`); a product's own Latin name wins (`dictum`).

## Docs

- `GLOSSARY.md`: glossary
- `docs/strategy.md`: brand, IA, SEO and design decisions
- `docs/redesign-brief.md`, `docs/design-system.md`: the look (Табло) and how to use it
- `docs/concepts-evaluation.md`: the first three homepage concepts (replaced by Табло)
- `docs/research/`: the research behind them
