import { defineProject } from '@/lib/project-schema'

import icon from './icon.png'

export default defineProject({
  slug: 'dictum',
  name: 'Dictum',
  za: 'приказките',
  pitch: 'Задържаш клавиш, говориш и текстът излиза точно там, където пишеш.',
  description:
    'Диктовка за Windows и Mac, която разпознава гласа ти на самия компютър, без Вход и без да пази записи. Разбира 25 езика, включително български.',
  en: {
    za: 'dictation',
    line: 'Hold a key, speak, and it types at your cursor, processed locally on Windows or Apple silicon Macs.',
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
      text: 'Докато диктуваш, веднага виждаш думите, разпознати дотук.',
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
      note: 'Файлът не е подписан, така че с включен Smart App Control няма да тръгне.',
    },
    {
      system: 'Mac с чип Apple',
      name: 'dictum-macos-arm64.zip',
      note: 'Първия път macOS го спира, затова го разреши от System Settings, Privacy & Security.',
    },
  ],
  hue: 'none',
  silhouette: 'microphone',
  icon,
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
      'Някои писма и бележки е по-бързо да ги кажеш, отколкото да ги напишеш. Задържаш един клавиш и Dictum пише направо в програмата, в която си, с точки и запетаи. Разбира 25 езика, включително български, а гласът ти не напуска компютъра и не се записва. Има и втори клавиш за изглаждане: само тогава готовият текст се праща на Claude.',
  },
  related: ['onova-za-klientite', 'onova-za-kafeto'],
})
