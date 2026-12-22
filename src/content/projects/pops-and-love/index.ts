import { defineProject } from '@/lib/project-schema'

import box from './box.webp'
import cover from './cover.webp'
import flavours from './flavours.webp'
import order from './order.webp'

export default defineProject({
  slug: 'pops-and-love',
  name: 'Pops and Love',
  za: 'кейк попсовете',
  pitch: 'Редиш си кутия с кейк попс на сайта и я пращаш директно във Viber.',
  description:
    'Сайтът на Pops and Love за ръчни кейк попс по поръчка: шест вкуса, кутия от 6 до 24 броя с цената пред теб и поръчка с едно съобщение.',
  en: {
    za: 'cake pops',
    line: 'You fill a box with cake pops, watch the price as you go, and send the order on Viber.',
    client: 'Pops and Love',
  },
  owner: 'client',
  client: { name: 'Pops and Love' },
  type: 'site',
  status: 'live',
  topics: ['hrana', 'biznes'],
  years: { from: 2026 },
  updatedAt: '2026-12-22',
  seo: { title: 'Pops and Love: сайт за кейк попс по поръчка' },
  links: {
    live: 'https://popsandlove.com',
  },
  hue: 321,
  icon: 'cake',
  silhouette: 'cakepops',
  cover: {
    src: cover,
    frame: 'browser',
    alt: 'Началото на сайта на Pops and Love: „Кейк попс по поръчка.“ с голям надпис, а до него ваза с кейк попс в шест вкуса.',
  },
  screens: [
    {
      src: flavours,
      frame: 'phone',
      alt: '„Нашите вкусове“ на телефон: кейк попс на клечка, а Какао се представя в балонче: „Здравей, аз съм Какао.“',
      caption: 'Шестте вкуса сами се представят, един по един.',
    },
    {
      src: box,
      frame: 'phone',
      alt: 'Кутия с 6 броя с по два кейк попс Какао, Червено кадифе и Фънфети, цена 15,00 €, а под Фънфети трите форми с цените им.',
      caption: 'Пълниш кутията и виждаш цената още докато избираш.',
    },
    {
      src: order,
      frame: 'phone',
      alt: 'Готовата кутия с цена 15,00 €, избор на дата и бутони „Изпрати във Viber“, WhatsApp, „Копирай“ и „Обади се“.',
      caption: 'Готовата кутия тръгва към сладкарите с едно натискане.',
    },
  ],
  body: {
    about:
      'Pops and Love правят кейк попс на ръка за датата, която си избрал. На сайта сам си редиш кутията по вкусове и форми, докато цената се смята пред очите ти. Накрая я пускаш във Viber или WhatsApp и сладкарите поемат оттам. Има и английска версия.',
  },
  related: ['a-el-key', 'ilindenche', 'onova-za-kuhnyata'],
})
