import { defineProject } from '@/lib/project-schema'

import checklist from './checklist.webp'
import progress from './progress.webp'
import sections from './sections.webp'
import ticked from './ticked.webp'

export default defineProject({
  slug: 'spisak-za-kamping',
  name: 'Списък за къмпинг',
  za: 'къмпинга',
  pitch: '78 неща за палатка, за да не се сетиш за фенера чак в гората.',
  description:
    'Списък за багаж за къмпинг със 78 неща по групи: палатка, храна, хигиена, първа помощ. Отметките стоят в телефона ти без Вход.',
  en: {
    za: 'camping',
    line: 'A packing list of 78 things, so you don’t remember the torch when you’re already in the woods.',
  },
  owner: 'own',
  type: 'app',
  status: 'live',
  topics: ['pochivka'],
  years: { from: 2022 },
  updatedAt: '2026-12-22',
  news: [
    {
      date: '2026-12-14',
      text: 'Списъкът вече е на нов адрес: kampinga.onovaza.com.',
    },
  ],
  seo: { title: 'Списък за къмпинг: какво да вземем с палатка' },
  links: {
    live: 'https://kampinga.onovaza.com',
    github: 'https://github.com/HayGrouve/camping',
  },
  featured: true,
  uiLanguage: 'both',
  hue: 150,
  silhouette: 'tent',
  search: [
    'палатка',
    'багаж',
    'списък',
    'чеклист',
    'фенер',
    'раница',
    'гора',
    'планина',
    'почивка',
    'първа помощ',
    'packing list',
    'checklist',
    'tent',
  ],
  cover: {
    src: checklist,
    frame: 'browser',
    alt: 'Списъкът за къмпинг: вляво снимка на палатка в планината и 0% опаковано, вдясно групи като „В палатката“ и „На открито“ с отметки.',
  },
  screens: [
    {
      src: progress,
      frame: 'phone',
      alt: 'Списъкът на телефон: снимка на палатка, 10% опаковано, 8 от 78 неща, и филтър „Оставащи“ над групата „На открито“.',
      caption: 'Горе веднага виждаш колко багаж още остава.',
    },
    {
      src: ticked,
      frame: 'phone',
      alt: 'Групата „В палатката“ с всичките пет неща отметнати и надпис „Готово“, а под нея „На открито“ с три от шест.',
      caption:
        'Всяко прибрано нещо се зачерква, а пълната група светва „Готово“.',
    },
    {
      src: sections,
      frame: 'phone',
      alt: 'Менюто „Към“: десет групи като „Храна“, „Хигиена и тоалетни принадлежности“ и „Първа помощ“, всяка с колко неща остават.',
      caption: 'Скачаш директно при групата, която товариш в момента.',
    },
  ],
  body: {
    about:
      'Всеки път преди палатка забравяш точно най-дребното: запалката, тирбушона или колчетата. Тук са събрани 78 неща по групи, които отмяташ, докато товариш багажника. Отметките остават в телефона ти и горе винаги виждаш колко още остава.',
  },
  // A trip with friends: the bill to split, the menu and the shopping list,
  // coffee outdoors.
  related: ['onova-za-smetkata', 'onova-za-kuhnyata', 'onova-za-kafeto'],
})
