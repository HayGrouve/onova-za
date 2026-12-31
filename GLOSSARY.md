# онова за

Shared language for the project hub. Strategy and reasoning: `docs/strategy.md`.

## Language

**Проект** (project):
One thing the owner made, own or for a client, with its own page at `/proekti/<slug>`.
_Avoid_: product (too narrow), case study, work item, portfolio piece

**За-фраза** (`za`):
The lowercase noun phrase that completes "онова за ___" for a project: "сметката", "кафето", "мебелите". The brand's unit; the biggest text beside every Контур.
_Avoid_: tagline, subtitle, category

**Име** (`name`):
The product's own name ("Dictum", "Pops and Love"). Shown next to the за-фраза, never instead of it.

**Pitch**:
What the project does, in one plain sentence. Shown wherever the project hangs.
_Avoid_: description (that is the meta description, a different field)

**Табло** (board):
The painted surface every page stands on, like a workshop wall where each tool has its outline. Projects hang on it.
_Avoid_: card grid, wall, dashboard

**Контур** (`silhouette`):
A project's own painted shape on the Табло: the pot, the cup, the tent. It says what the thing is when the name is missing.
_Avoid_: икона (that is the project's own picture), logo

**Икона** (`icon`):
The project's own icon, the one people know from its browser tab or their home screen. It stands for the project in the app drawer and in the shortcuts of the installed hub.
_Avoid_: Контур (that is painted on the Табло), logo

**Табелка** (plate):
A calm sheet on the Табло that holds long text or a form.
_Avoid_: card, panel

**История** (`story`):
What a client project's page tells: Задачата, Какво направих, Какво може сега (Какво ще може, until the site is live).
_Avoid_: case study, testimonial

**Новина** (`news`):
One dated sentence about a real change in a project. Shown in Какво ново and as "Ново" in the app drawer, gone after 90 days.
_Avoid_: changelog, post

**Индекс** (index):
`/proekti`, the dense list of every project: its Контур, noun, pitch, Вид, years and the way to it.

**Чие** (`owner`):
`own` (Мое) or `client` (За клиент). Client work always names the client.

**Статус** (`status`):
`live` (На живо), `building` (В правене), `experiment` (Експеримент), `archived` (Архив). Always shown as a word, never colour alone.

**Вид** (`type`):
`app` (Приложение), `site` (Сайт), `system` (Система, a business back-office), `desktop` (Десктоп).

**Тема** (`topics`):
Internal grouping used for related projects and, once a topic has 3+ projects, topic pages. Never shown to visitors.

**Акаунт** (account):
One person's онова за identity, shared by every own project that has sign-in. Each project keeps its own data and its own payments.
_Avoid_: профил, регистрация, user

**Вход** (sign-in):
The one way into your Акаунт, on the hub's `/vhod`. A new email creates the Акаунт in the same step, so there is no separate sign-up.
_Avoid_: регистрация, sign-up, логин

**Изход** (sign-out):
Leaving your Акаунт. It signs you out of every онова за project at once, in this browser. Other devices stay in until you end them from `/akaunt` ("Излез от другите устройства").
_Avoid_: logout

**Изтрий данните** (remove project data):
Wipes what one project holds about you. Your Акаунт and the other projects stay, and you stay signed in. Deleting the Акаунт itself (**Изтрий Акаунта**) happens only on the hub.
_Avoid_: изтрий профила, изтрий акаунта

**Цвят** (`hue`):
The main colour of the project's Икона as an OKLCH hue, or `none` when it has none. Shown only in the app drawer. Lightness and chroma come from the theme, so any hue outside 270 to 320 passes contrast.
_Avoid_: brand colour (it is one hue, not the product's palette)
