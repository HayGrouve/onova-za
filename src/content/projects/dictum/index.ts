import { defineProject } from '@/lib/project-schema'

export default defineProject({
  slug: 'dictum',
  name: 'Dictum',
  za: 'приказките',
  pitch: 'Задържаш клавиш, говориш и текстът се появява там, където пишеш.',
  description:
    'Диктовка за Windows, която работи изцяло на компютъра: без Вход, без облак и без история. Разбира 25 езика, сред тях български и английски.',
  owner: 'own',
  type: 'desktop',
  status: 'live',
  topics: ['kod'],
  years: { from: 2026 },
  updatedAt: '2026-12-14',
  seo: { title: 'Dictum: диктовка на гласа в текст за Windows' },
  uiLanguage: 'en',
  links: {
    download: 'https://github.com/HayGrouve/dictum/releases/latest',
    github: 'https://github.com/HayGrouve/dictum',
  },
  hue: 190,
  body: {
    about:
      'Dictum е за всичко, което е по-бързо да кажеш, отколкото да напишеш. Работи във всяка програма, в която пишеш, и сам слага препинателните знаци. Гласът ти не излиза от компютъра и не се записва никъде, така че можеш да диктуваш и неща, които не би пратил в облака.',
  },
  related: ['onova-za-klientite', 'onova-za-kafeto'],
})
