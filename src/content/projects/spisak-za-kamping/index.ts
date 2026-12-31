import { defineProject } from '@/lib/project-schema'

import checklist from './checklist.webp'
import icon from './icon.png'
import progress from './progress.webp'
import sections from './sections.webp'
import ticked from './ticked.webp'

export default defineProject({
  slug: 'spisak-za-kamping',
  name: 'Списък за къмпинг',
  za: 'къмпинга',
  pitch: '78 неща за палатка, за да не се сетиш за фенера чак в гората.',
  description:
    'Списък за багаж за къмпинг със 78 неща по групи: палатка, храна, хигиена и първа помощ. Отметките се пазят на устройството ти без Вход.',
  en: {
    za: 'camping',
    line: 'A 78-item packing list so you don’t leave the torch at home.',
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
  uiLanguage: 'both',
  hue: 136,
  silhouette: 'tent',
  icon,
  search: [
    'палатка',
    'палатки',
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
      hangsOnPhone: true,
    },
    {
      src: ticked,
      frame: 'phone',
      alt: 'Групата „В палатката“ с всичките пет неща отметнати и надпис „Готово“, а под нея „На открито“ с три от шест.',
      caption:
        'Всяко прибрано нещо се зачерква, а щом приключиш с групата, тя светва „Готово“.',
    },
    {
      src: sections,
      frame: 'phone',
      alt: 'Менюто „Към“: десет групи като „Храна“, „Хигиена и тоалетни принадлежности“ и „Първа помощ“, всяка с броя на оставащите неща.',
      caption: 'Скачаш директно при групата, която товариш в момента.',
    },
  ],
  body: {
    about:
      'Всеки път преди да тръгнеш на палатка забравяш точно най-дребното: запалката, тирбушона или колчетата. Тук са събрани 78 неща по групи, които отмяташ, докато товариш багажника. Отметките се пазят на устройството ти без Вход и горе винаги виждаш колко още ти остава.',
  },
  // A trip with friends: the bill to split, the menu and the shopping list,
  // coffee outdoors.
  related: ['onova-za-smetkata', 'onova-za-kuhnyata', 'onova-za-kafeto'],
})
