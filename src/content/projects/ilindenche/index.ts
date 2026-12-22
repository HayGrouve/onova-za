import { defineProject } from '@/lib/project-schema'

import cover from './cover.webp'
import documents from './documents.webp'
import menu from './menu.webp'

export default defineProject({
  slug: 'ilindenche',
  name: 'ДГ № 52 „Илинденче“',
  za: 'детската градина',
  pitch:
    'Менюто с алергени и бланките на градината, най-после четливи на телефон.',
  description:
    'Новият сайт на ДГ № 52 „Илинденче“ в София: седмично меню с филтър за алергени, бланки с търсене и новини, обновявани от екипа.',
  en: {
    za: 'the kindergarten',
    line: 'The week’s menu with the allergens marked, and forms parents can search and read on a phone.',
    client: 'Ilindenche, Kindergarten No. 52, Sofia',
  },
  owner: 'client',
  client: { name: 'ДГ № 52 „Илинденче“, София' },
  type: 'site',
  status: 'building',
  topics: ['hrana'],
  years: { from: 2026 },
  updatedAt: '2026-12-22',
  seo: { title: 'ДГ № 52 „Илинденче“: новият сайт на градината' },
  hue: 95,
  icon: 'flower',
  silhouette: 'blocks',
  cover: {
    src: cover,
    frame: 'browser',
    alt: 'Началото на новия сайт: „Добре дошли в ДГ № 52 „Илинденче““, снимки на двете сгради с дворовете и работно време 07:00 до 19:00.',
  },
  screens: [
    {
      src: menu,
      frame: 'phone',
      alt: 'Седмичното меню на телефон: избран алерген „млечни“, дните с такива ястия са отбелязани, а под закуската стоят етикети глутен и млечни.',
      caption:
        'Избираш алергена на детето и веднага виждаш в кои дни и ястия го има.',
    },
    {
      src: documents,
      frame: 'phone',
      alt: 'Документите на телефон: търсене за „заявление“ показва 3 документа, а първият е заявление за отсъствие с бутон „Отворете PDF“.',
      caption: 'Бланки и заявления с търсене, без ровене по папки.',
    },
  ],
  body: {
    about:
      'Общинска детска градина с ясла в две сгради в София. Новият сайт е за родителите: седмичното меню е четливо на телефон и свети за избрания алерген, а бланките се намират с търсене. Екипът си го обновява сам. Още не е пуснат на основния адрес.',
  },
  related: ['pops-and-love', 'a-el-key', 'onova-za-kuhnyata'],
})
