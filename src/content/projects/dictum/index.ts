import { defineProject } from '@/lib/project-schema'

export default defineProject({
  slug: 'dictum',
  name: 'Dictum',
  za: 'приказките',
  pitch: 'Задържаш клавиш, говориш и текстът излиза точно там, където пишеш.',
  description:
    'Диктовка за Windows и Mac, която разпознава гласа ти на самия компютър, без Вход и без да пази записи. Разбира 25 езика, включително български.',
  en: {
    za: 'talking',
    line: 'Hold a key, speak, and it types where you are. Your voice stays on your Windows PC or Apple silicon Mac.',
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
  seo: { title: 'Dictum: диктовка на гласа в текст за Windows и Mac' },
  uiLanguage: 'en',
  links: {
    download: 'https://github.com/HayGrouve/dictum/releases/latest',
    github: 'https://github.com/HayGrouve/dictum',
  },
  files: [
    {
      system: 'Windows',
      name: 'dictum-windows-x64.zip',
      note: 'Не е подписан: с включен Smart App Control няма да тръгне.',
    },
    {
      system: 'Mac с чип Apple',
      name: 'dictum-macos-arm64.zip',
      note: 'Първия път macOS го спира: разреши го от System Settings, Privacy & Security.',
    },
  ],
  hue: 190,
  silhouette: 'microphone',
  search: [
    'диктовка',
    'приказка',
    'диктуване',
    'глас',
    'говорене',
    'микрофон',
    'текст',
    'Windows',
    'Mac',
    'dictation',
    'voice',
    'speak',
    'speech to text',
    'typing',
  ],
  body: {
    about:
      'За онези дълги писма и бележки, които е по-бързо да кажеш, отколкото да напишеш на клавиатурата. Dictum пише в програмата, в която си, и сам слага точки и запетаи. Гласът ти не напуска компютъра и не се записва. И написаното остава при теб, освен ако сам включиш втория клавиш: той праща текста на Claude, за да го изглади.',
  },
  related: ['onova-za-klientite', 'onova-za-kafeto'],
})
