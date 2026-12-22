import { defineProject } from '@/lib/project-schema'

import catalogue from './catalogue.webp'
import cover from './cover.webp'
import product from './product.webp'

export default defineProject({
  slug: 'a-el-key',
  name: 'Мебели Андрей Какрински',
  za: 'мебелите',
  pitch: 'Кухни, гардероби и спални по поръчка: разглеждаш и питаш за оферта.',
  description:
    'Сайтът на Андрей Какрински, майстор на мебели по поръчка: каталог с готови кухни, гардероби и спални, снимки на всяка работа и бърза оферта.',
  en: {
    za: 'furniture',
    line: 'A furniture maker’s finished kitchens, wardrobes and bedrooms, each with a way to ask for a quote.',
    client: 'Andrey Kakrinski',
  },
  owner: 'client',
  client: { name: 'Андрей Какрински' },
  type: 'site',
  status: 'live',
  topics: ['dom', 'biznes'],
  years: { from: 2025 },
  updatedAt: '2026-12-22',
  seo: { title: 'Мебели Андрей Какрински: каталог на мебели' },
  links: {
    live: 'https://www.a-el-key.com',
  },
  hue: 215,
  icon: 'armchair',
  silhouette: 'armchair',
  cover: {
    src: cover,
    frame: 'browser',
    alt: 'Началото на сайта: „Мебели по поръчка с качество без компромис“ върху снимка на всекидневна, с бутони „Разгледайте каталога“ и „За нас“.',
  },
  screens: [
    {
      src: catalogue,
      frame: 'browser',
      alt: 'Каталогът: търсене и категории като Кухни, Спални и Гардероби вляво, а вдясно карти с проекти със снимка и категория.',
      caption: 'Готовите проекти, подредени по стаи и с търсене.',
    },
    {
      src: product,
      frame: 'browser',
      alt: 'Проектът „Светла и модерна кухня“: голяма снимка с още две отдолу, описание и бутон „Заявете оферта“.',
      caption: 'Харесаш ли някоя кухня, искаш оферта направо от нея.',
    },
  ],
  body: {
    about:
      'Андрей Какрински прави кухни, гардероби, спални и детски стаи по поръчка. На сайта му са събрани готовите проекти по категории, със снимки и кратко описание. Харесаш ли нещо, звъниш или пишеш във Viber направо от страницата. Новите си неща той качва сам.',
  },
  related: ['pops-and-love', 'onova-za-klientite', 'ilindenche'],
})
