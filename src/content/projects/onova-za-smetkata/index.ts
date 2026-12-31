import { defineProject } from '@/lib/project-schema'

import claim from './claim.webp'
import build from './build.webp'
import icon from './icon.png'
import settle from './settle.webp'
import table from './table.webp'

export default defineProject({
  slug: 'onova-za-smetkata',
  name: 'Онова за сметката',
  za: 'сметката',
  pitch: 'Снимаш бележката, пращаш линк и всеки си плаща само своето.',
  description:
    'Разделяне на сметка в ресторант без смятане на ум: снимаш бележката, всеки отбелязва своето и връща парите с Revolut или по IBAN.',
  en: {
    za: 'the bill',
    line: 'Snap a photo of the restaurant bill, share a link, and everyone pays only for what they had.',
  },
  owner: 'own',
  type: 'app',
  status: 'live',
  topics: ['pari', 'hrana'],
  years: { from: 2026 },
  updatedAt: '2026-12-28',
  news: [
    {
      date: '2026-12-05',
      text: 'Гостите вече се добавят сами от линка, без да пишеш имената им.',
    },
    {
      date: '2026-11-27',
      text: 'В една сметка вече можеш да качиш до 10 снимки на бележки.',
    },
  ],
  seo: { title: 'Онова за сметката: разделяне на сметка по артикули' },
  links: {
    live: 'https://smetkata.onovaza.com',
    github: 'https://github.com/HayGrouve/onova-za-smetkata',
  },
  akaunt: {
    subdomain: 'smetkata',
    staysInBrowser:
      'Бързата сметка от онова за сметката остава в браузъра и след Изход. Затвори я, преди да излезеш. Ако е изчезнала сама след 12 часа, изчисти данните на smetkata.onovaza.com от настройките на браузъра.',
  },
  hue: 250,
  silhouette: 'receipt',
  icon,
  search: [
    'сметки',
    'касова бележка',
    'ресторант',
    'заведение',
    'механа',
    'разделяне',
    'раздели',
    'бакшиш',
    'пари',
    'Revolut',
    'IBAN',
    'receipt',
    'restaurant',
    'split',
    'tip',
  ],
  cover: {
    src: claim,
    frame: 'phone',
    alt: 'Сметка от „Механа Чучура“ на телефон: до всеки ред са инициалите на хората, които са го взели, а отдолу е дялът на госта, 7,50 €.',
  },
  screens: [
    {
      src: build,
      frame: 'phone',
      alt: 'Сглобяване на сметка от „Пробна механа“: шест реда, въведени на ръка, а отдолу четиримата на масата и бутон „Сложи я на масата“.',
      caption: 'Пишеш редовете на ръка или просто снимаш бележката.',
    },
    {
      src: table,
      frame: 'phone',
      alt: 'Сметката на масата: до всеки ред са инициалите на хората, които са го взели, а отдолу остава неразпределена една бройка за 5,90 €.',
      caption:
        'Можеш да разпределиш сметката и сам: избираш човек и докосваш редовете му.',
    },
    {
      src: settle,
      frame: 'phone',
      alt: 'Разплащане: общо 60,50 € с 10% бакшиш, дяловете на Ана и Мария с бутони „В брой“ и „Напомни“ и колко още остава.',
      caption:
        'Виждаш кой вече ти е върнал парите и на кого да пратиш леко напомняне.',
    },
  ],
  sampleScreens: true,
  body: {
    about:
      'Един пие вода, друг поръчва стек и никой не иска да делите поравно. Снимаш бележката, пускаш линка в чата и всеки си отбелязва своето. После всеки превежда своя дял на човека, който е платил, с Revolut или по IBAN. Гостите отварят линка без Вход.',
  },
  related: ['onova-za-kuhnyata', 'onova-za-kafeto'],
})
