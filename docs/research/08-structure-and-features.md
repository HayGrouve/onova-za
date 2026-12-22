# 08 Structure and features for the redesign

Researched 2026-12-22. Builds on 01 (IA, thresholds) and 07 (project page, header, footer). **(J)** marks my judgement; everything else cites a page I opened.

## 1. Answer

Give strangers the homepage and the owner the drawer. The drawer already launches every app, so the homepage can answer a client's three questions: what do you make, for whom, how do I reach you. Keep the "онова за ___" hero, name the person and both offers in it, move client work up from fourth shelf to second section, add one plain "what I can make for you" block with a phone or Viber contact, then show the apps compactly. Best additions: real client quotes, fuller client pages, drawer pins and "ново" dots. Skip the blog, now page, uptime page and badges.

## 2. What twelve comparable sites do

| Site | Order on the home page | Person | Contact |
|---|---|---|---|
| [Stuff & Nonsense](https://stuffandnonsense.co.uk/) (solo) | Promise, client names, CTA, services, 3 projects (two with quotes), posts, CTA | "I'm Andy Clarke", cartoon art | Phone or WhatsApp, "taking on new projects next month" |
| [Hicks.design](https://hicks.design/) (solo) | One-line promise, client grid, about | Name line above the headline | Phone, email |
| [Nic Chan](https://nicchan.me/) (solo) | Intro with own product, client logos, posts | Pixel avatar | Form or email |
| [rejuvenize](https://rejuvenize.github.io/) (solo) | Promise, services, own app, how I work, contact | "I'm mainly a solo builder" | Short form plus email |
| [Left Logic](https://leftlogic.com/) | Own products, then "Work with us" | None | Email, response hours |
| [Matthias Ott](https://matthiasott.com/) (solo) | Intro, two services, posts | Name and trade | Email, phone |
| [Jonnie Hallman](https://destroytoday.com/) (solo) | Prose: client work, own app, posts, contact | Prose voice | Email, says which work he loves |
| [Daniel Zarick](https://www.danielzarick.com/) (solo) | Own company, past client studio, posts | Prose, [failed projects](https://www.danielzarick.com/failed/) | Email |
| [Mubs](https://mubs.me/) (solo) | Intro, two featured projects, posts | Name and trade | None prominent |
| [Josh Pigford](https://joshpigford.com/) (solo) | Name, six products with one line each | Name | Social |
| [Good Enough](https://goodenough.us/) (tiny) | Prose, own products | Collective voice | Contact page |
| [Spatie](https://spatie.be/) (small) | "Open for new clients", products, services, approach, hire us | Team | Email prefilled with project, planning, budget |

Patterns: most sites selling services say so before showing a product. Client work is evidenced by a named client plus visible work, sometimes a quote. Without a portrait, the person appears through name, first person voice, place and direct contact.

## 3. What makes people get in touch

**Small-business clients.** GoDaddy's [survey](https://www.godaddy.com/resources/news/what-clients-want) (2022, 204 US owners plus 18 interviews, a vendor) is the closest evidence:

- 59% would choose an acquaintance over anyone; 0% would choose someone with neither portfolio nor recommendations.
- 64% would be suspicious of a pro with no reviews.
- No interviewee was decided by low price.

So the site mostly **confirms a referral** (J). In a [Clutch survey](https://clutch.co/resources/what-trustworthy-websites-look-like-2025) of 263 US consumers, 42% distrusted sites with no visible contact and 65% distrusted typos or placeholder text. [NN/g](https://www.nngroup.com/articles/trustworthy-design/) lists upfront disclosure, including prices, and current content as trust factors; its participants trusted outside reviews over self-published quotes.

**Hiring managers.** No rigorous study for developers found. UX proxies: 65% spend under four minutes on a first visit, 75% stop at a broken link, 35% stop at heavy animation, 71% want three or four cases ([UXfolio, 100+ people, vendor](https://blog.uxfol.io/how-hiring-managers-review-ux-portfolios/)). NN/g's 204 hiring respondents wanted scannable work, the problem, and **your specific role** ([NN/g](https://nngroup.com/articles/ux-design-portfolios/)). I could not trace the popular "30 seconds" figure to a study.

## 4. Recommended homepage order

| # | Section | Reason |
|---|---|---|
| 1 | **Hero.** Keep the phrase and stage. Lede: name, София, "правя приложения и сайтове по поръчка". Buttons: "Виж приложенията", "Искам сайт" | Today the name and client work appear only near the end |
| 2 | **За клиенти.** Three cards: client name, what the site lets people do, live link | Now about two thirds down the page; named work is the strongest asset |
| 3 | **Какво мога да направя за теб.** Three concrete jobs drawn from real work (catalogue with enquiries, order by Viber, site the staff update), how it goes, contact | Service sites say this early; the homepage never does |
| 4 | **Приложения.** All own apps, compact, with "Отвори". Account, no-login and desktop become labels, the Акаунт strip one line | Regulars use the drawer; strangers need breadth |
| 5 | **Кой прави това.** Two or three first person sentences, how you work, link to За мен | Replaces the portrait with voice and facts |
| 6 | **Пиши ми.** Repeated contact with response time | Most service-led sites here end on contact |

This reverses 01's "own products first", because client work is now an explicit goal (J). За мен should carry the CV: role, what you do, languages, availability, LinkedIn, optional PDF. strategy.md currently bans work history and stacks; hiring managers want role and process, so the owner must choose.

## 5. Client page: minimum honest structure

Hicks.design's [small case](https://hicks.design/work/shareopenly) needs only client, service, short story and image.

1. Client, place, year, Статус, live link.
2. **Задачата:** one or two sentences on what was missing, confirmed by the client.
3. **Какво направих:** three to five concrete things, plus what was not yours (photos, logo, texts).
4. Two or three captioned screens.
5. **Какво може сега:** abilities, not results. "Сладкарите получават готовата поръчка във Viber" is checkable; "повече поръчки" is not.
6. Quote with name and role, only if real and approved. Otherwise omit the block.
7. "Искаш нещо подобно?" with contact.

The kindergarten stays "В правене" until launch.

## 6. Ranked features

| # | Feature | Value | Effort | Stale risk | Owner must supply |
|---|---|---|---|---|---|
| 1 | Phone or Viber beside email, plus response time | High | Low | Low | Number, honest reply time |
| 2 | Services block (section 3) | High | Low | Low | Which jobs he wants; optional "от" price |
| 3 | Fuller client pages | High | Medium | Low | Role, what was missing, permissions |
| 4 | Real client quotes, ideally linked to an outside review | High | Low | Low | Three approved quotes |
| 5 | Credit link in client site footers | High (J) | Low | None | Client permission |
| 6 | Drawer pins and a "последно отваряни" row | High for owner | Low | None | Nothing |
| 7 | "Ново" dot in the drawer since last visit, one line on the project page | Medium | Medium | Medium | One dated sentence per real change |
| 8 | Android and desktop icon shortcuts | Medium | Low | None | His top three apps |
| 9 | Drawer keyboard: one key opens, typing filters, Enter launches | Medium, desktop | Low | None | Nothing |
| 10 | Availability line | Medium | Low | **High** | Real state; auto-hide after a set date |

Notes:

- **6:** store locally. Pins first, then one short recents row; never reshuffle the grid (J). List the new keys on the privacy page.
- **7:** all ten `updatedAt` values are identical (2026-12-21), so they cannot drive this. Add an optional `news: { date, text }`, compare it with a locally stored last visit, and hide it after about 90 days (J).
- **9:** a filter inside the drawer, not a separate palette; 07's threshold of 30 stands. Accelerators serve repeat users and should be [easy to ignore](https://www.nngroup.com/articles/ui-accelerators/).

### Platform support, checked

Versions from [MDN compat data](https://github.com/mdn/browser-compat-data) 8.1.14 (2026-12-17). Current Chrome is 159.

| Capability | Chrome Android | Desktop | Verdict |
|---|---|---|---|
| Manifest `shortcuts` | 84, shows [first three](https://web.dev/learn/pwa/enhancements) | Chrome/Edge 96, first ten; Safari 17.4 | **Use.** URLs must be [in scope](https://www.w3.org/TR/appmanifest/), so subdomains need a hub redirect route. Test on the phone |
| `share_target` | 76 | Chrome/Edge 89; not Safari or Firefox | Not on the hub. Good for the kitchen app (share a recipe link) |
| App icon badge | [No](https://developer.chrome.com/docs/capabilities/web-apis/badging-api); only a notification dot | Windows and macOS 81 | Skip: owner is on Android |
| `scope_extensions` | Sources conflict: MDN says 138, [Chromium](https://groups.google.com/a/chromium.org/g/blink-dev/c/KJ3gMgcvFgs) says unsupported | 138 | Later, desktop only: could keep subdomains inside the hub window |
| `navigator.install()` | Conflict: MDN says 158, [Chromium](https://groups.google.com/a/chromium.org/d/msgid/blink-dev/dc40448e-61c3-468f-929c-b17bfa21771fn%40chromium.org) says Android later | 158 | Wait |

## 7. What not to build

- **Now page.** Zarick's homepage still links to a [now page](https://www.danielzarick.com/now/) last updated in May 2021.
- **Blog or public changelog page.** Per-project `news` lines cover it, and vanish when old.
- **Uptime page.** The Статус word is enough (J).
- **Push notifications** just to get an Android dot.
- **Metrics, logo walls, star ratings.** Three clients shown properly beat a wall (J).
- **Long contact form.** Use a prefilled email, as Spatie does.
- **Generated avatar, now-playing widget or visitor counter** (J).

## 8. Limits

- Client and hiring evidence is American, partly vendor-run, and partly about UX roles. Nothing Bulgarian was found, not even a reliable Viber usage figure.
- Viber's [deep link docs](https://developers.viber.com/docs/tools/deep-links/) cover bots only, not phone numbers. Test any such link.
- How an installed hub shows an app on a subdomain on Android was not tested on a device.
- The three client covers are blank in the supplied screenshots. Probably lazy loading during capture, but check.

Other sources: [NN/g on About pages](https://www.nngroup.com/articles/about-us-information-on-websites/), [now page definition](https://nownownow.com/about).
