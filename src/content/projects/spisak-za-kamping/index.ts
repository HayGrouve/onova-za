import { defineProject } from '@/lib/project-schema'

import checklist from './checklist.webp'
import progress from './progress.webp'
import sections from './sections.webp'
import ticked from './ticked.webp'

export default defineProject({
  slug: 'spisak-za-kamping',
  name: 'Списък за къмпинг',
  za: 'къмпинга',
  pitch: '78 неща за палатката, отметнати едно по едно, преди да тръгнеш.',
  description:
    'Списък за багаж за къмпинг със 78 неща в групи: в палатката, на открито, хигиена. Отметките се пазят в телефона, а прогресът се вижда отгоре.',
  owner: 'own',
  type: 'app',
  status: 'live',
  topics: ['pochivka'],
  years: { from: 2022 },
  updatedAt: '2026-12-14',
  seo: { title: 'Списък за къмпинг: какво да вземем с палатка' },
  links: {
    live: 'https://kampinga.onovaza.com',
    github: 'https://github.com/HayGrouve/camping',
  },
  featured: true,
  hue: 150,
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
      caption: 'Колко ти остава се вижда най-отгоре.',
    },
    {
      src: ticked,
      frame: 'phone',
      alt: 'Групата „В палатката“ с всичките пет неща отметнати и надпис „Готово“, а под нея „На открито“ с три от шест.',
      caption: 'Отметнатото се зачерква, а готовата група го казва.',
    },
    {
      src: sections,
      frame: 'phone',
      alt: 'Менюто „Към“: десет групи като „Храна“, „Хигиена и тоалетни принадлежности“ и „Първа помощ“, всяка с колко неща остават.',
      caption: 'Скачаш направо до групата, която товариш.',
    },
  ],
  body: {
    about:
      'Преди всяко пътуване с палатка нещо остава у дома. Списъкът за къмпинг събира 78 неща в групи като „В палатката“ и „На открито“, а ти ги отметваш едно по едно, докато товариш колата. Отметките се пазят в телефона и отгоре се вижда колко ти остава.',
  },
  // A trip with friends: the bill to split, the menu and the shopping list,
  // coffee outdoors.
  related: ['onova-za-smetkata', 'onova-za-kuhnyata', 'onova-za-kafeto'],
})
