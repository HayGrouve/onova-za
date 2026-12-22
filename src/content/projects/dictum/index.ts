import { defineProject } from '@/lib/project-schema'

export default defineProject({
  slug: 'dictum',
  name: 'Dictum',
  za: 'приказките',
  pitch: 'Задържаш клавиш, говориш и текстът излиза точно там, където пишеш.',
  description:
    'Диктовка за Windows, която работи изцяло на твоя компютър: без Вход, без облак и без записи. Разбира 25 езика, включително български.',
  en: {
    za: 'talking',
    line: 'Hold a key, speak, and the words land where you’re typing. It all runs on your own Windows PC.',
  },
  owner: 'own',
  type: 'desktop',
  status: 'live',
  topics: ['kod'],
  years: { from: 2026 },
  updatedAt: '2026-12-22',
  news: [
    {
      date: '2026-12-21',
      text: 'Докато диктуваш, над индикатора виждаш думите, разпознати дотук.',
    },
  ],
  seo: { title: 'Dictum: диктовка на гласа в текст за Windows' },
  uiLanguage: 'en',
  links: {
    download: 'https://github.com/HayGrouve/dictum/releases/latest',
    github: 'https://github.com/HayGrouve/dictum',
  },
  hue: 190,
  silhouette: 'microphone',
  search: ['диктовка', 'глас', 'Windows', 'dictation', 'voice', 'speak'],
  body: {
    about:
      'За онези дълги писма и бележки, които е по-бързо да кажеш, отколкото да начукаш на клавиатурата. Dictum работи във всяка програма и сам слага точки и запетаи. Гласът ти не напуска компютъра и не се пази никъде, дори за най-личните неща.',
  },
  related: ['onova-za-klientite', 'onova-za-kafeto'],
})
