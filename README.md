# онова за

Everything Цветомир Цеков makes, in one place: small apps for everyday problems and websites for clients. Each project is named by what it is for: онова за сметката, онова за кафето, онова за мебелите.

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

1. Take the screenshots with `pnpm capture` and save them next to the new `index.ts`, the first as `cover.webp`, then uncomment the `cover` import and block (they start commented so the build reports the fields, not a missing file; no screenshot worth showing, leave the cover out):

   ```bash
   pnpm capture https://kuhnyata.onovaza.com src/content/projects/onova-za-kuhnyata/cover.webp --frame browser
   pnpm capture <url> <out.webp> --frame phone [--dark] [--wait-for <selector>] [--full] [--storage <state.json>]
     [--click <selector>]... [--top <selector>] [--clip <selector>]
   ```

   `browser` is a 1440x900 window, `phone` a 390x844 phone at 2x (780x1688). Motion is off and fonts and the network settle before the shot. `--wait-for` waits for a selector, `--full` takes the whole page and `--storage` loads a Playwright storage state for pages behind Вход. `--click` clicks a selector (repeat it for several clicks, in order), then `--top` scrolls a selector to the top edge so no line of text is cut there, and `--clip` shoots only one selector's box. Mind sticky bars: they can cover what is under them. Add more shots as `screens` (up to 4) with a caption each; a desktop window that cannot be read on a phone takes a phone shot of the same page as `onPhone`; demo data says so in the caption, and nobody's real data goes in a shot.

   The pages never serve these files as they are: `next dev` and `next build` first make each one in up to nine widths (`scripts/screenshots.mjs`, 0.1s a file, only what is new). Nothing to run, nothing to commit. A shot added while `next dev` runs shows whole until you start it again.

2. Replace every `TODO` and fill in the fields. The schema explains each one; `pnpm build` fails with the slug and field until everything is valid (alt text, word counts, hue band, client block, no `TODO` or `todo` left, a shape of its own instead of `box`). `en` is its line on the English page. Work for a client also needs `client`, `en.client` and a `story` instead of `body`; a download needs `files`.
3. The scaffold sets `hue` (OKLCH degrees, anything outside 270 to 320) to the allowed hue farthest from every other project's (`scripts/pick-hue.mjs`). Change it if you like: a test checks that every allowed hue keeps contrast in both themes, so any value is safe.
4. Set `seo.title` (about 50 characters, what people would search for) if the default `{name}: {pitch}` is longer.
5. That's it: the project appears on the homepage, the index, related projects, the sitemap, structured data and gets its own OG image.

Four fields decide how it hangs on the home page: `silhouette` is its painted outline (it starts on `box`, which the build refuses; draw its own in `src/lib/silhouettes.ts`, see `docs/design-system.md`), `cover` puts a screen on it and `cover.frame` says how much room it takes (a client's can hang a phone capture on a phone instead: `hangsOnPhone: true` on one of its `screens`), and `owner` decides between За клиенти and Приложения. The rest is `src/lib/board.ts`. The order in `src/content/registry.ts` is the order everywhere.

Slugs use the official Bulgarian transliteration (`kuhnyata`, not `kuhnqta`); a product's own Latin name wins (`dictum`).

## Docs

- `GLOSSARY.md`: glossary
- `docs/strategy.md`: brand, IA, SEO and design decisions
- `docs/redesign-brief.md`, `docs/design-system.md`: the look (Табло) and how to use it
- `docs/concepts-evaluation.md`: the first three homepage concepts (replaced by Табло)
- `docs/research/`: the research behind them
