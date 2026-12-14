import { defineProject } from '@/lib/project-schema'

import claim from './claim.webp'
import build from './build.webp'
import settle from './settle.webp'
import table from './table.webp'

export default defineProject({
  slug: 'onova-za-smetkata',
  name: 'Онова за сметката',
  za: 'сметката',
  pitch:
    'Снимаш бележката, всеки отбелязва своето и връща парите на един човек.',
  description:
    'Приложение за разделяне на сметка в ресторант: снимате бележката, всеки отбелязва какво е ял и пил и връща парите с Revolut или по IBAN.',
  owner: 'own',
  type: 'app',
  status: 'live',
  topics: ['pari', 'hrana'],
  years: { from: 2026 },
  updatedAt: '2026-12-14',
  seo: { title: 'Онова за сметката: разделяне на сметка по артикули' },
  links: {
    live: 'https://smetkata.onovaza.com',
    github: 'https://github.com/HayGrouve/onova-za-smetkata',
  },
  featured: true,
  akaunt: { subdomain: 'smetkata' },
  hue: 38,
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
      caption:
        'Редовете се пишат на ръка или излизат от снимката на бележката. Пробни данни.',
    },
    {
      src: table,
      frame: 'phone',
      alt: 'Сметката на масата: до всеки ред са инициалите на хората, които са го взели, а отдолу остава неразпределена една бройка за 5,90 €.',
      caption:
        'Домакинът може да разпредели и сам, като избере човек и докосне редовете му. Пробни данни.',
    },
    {
      src: settle,
      frame: 'phone',
      alt: 'Разплащане: общо 60,50 € с 10% бакшиш, дяловете на Ана и Мария с бутони „В брой“ и „Напомни“ и колко още остава.',
      caption: 'Виждаш кой ти е върнал и на кого да напомниш. Пробни данни.',
    },
  ],
  body: {
    about:
      'Онова за сметката е за вечерите, на които всеки е поръчал различно и никой не иска да дели поравно. Снимаш бележката, пращаш линк на масата и всеки от своя телефон отбелязва какво е ял и пил. После връща своя дял на този, който е платил, с Revolut или по IBAN. Ти влизаш с Акаунта си, а гостите отварят линка без Вход.',
  },
  related: ['onova-za-kuhnyata', 'onova-za-kafeto'],
})
