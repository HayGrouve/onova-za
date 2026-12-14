import { defineProject } from '@/lib/project-schema'

import box from './box.webp'
import cover from './cover.webp'
import flavours from './flavours.webp'
import order from './order.webp'

export default defineProject({
  slug: 'pops-and-love',
  name: 'Pops and Love',
  za: 'кейк попсовете',
  pitch:
    'Кейк попс по поръчка: пълниш кутия на сайта и я пращаш с едно съобщение.',
  description:
    'Сайтът на Pops and Love, кейк попс на ръка по поръчка: шест вкуса, кутия от 6 до 24 броя с цената пред очите ти и поръчка с едно съобщение във Viber.',
  owner: 'client',
  client: { name: 'Pops and Love' },
  type: 'site',
  status: 'live',
  topics: ['hrana', 'biznes'],
  years: { from: 2026 },
  updatedAt: '2026-12-14',
  seo: { title: 'Pops and Love: сайт за кейк попс по поръчка' },
  links: {
    live: 'https://popsandlove.com',
  },
  hue: 321,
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
      caption: 'Всеки от шестте вкуса сам казва какъв е.',
    },
    {
      src: box,
      frame: 'phone',
      alt: 'Кутия с 6 броя с по два кейк попс Какао, Червено кадифе и Фънфети, цена 15,00 €, а под Фънфети трите форми с цените им.',
      caption:
        'Пълниш кутията с вкусове и форми и цената се смята, докато избираш.',
    },
    {
      src: order,
      frame: 'phone',
      alt: 'Готовата кутия с цена 15,00 €, избор на дата и бутони „Изпрати във Viber“, WhatsApp, „Копирай“ и „Обади се“.',
      caption: 'Кутията тръгва към сладкарите с едно съобщение.',
    },
  ],
  body: {
    about:
      'Pops and Love правят кейк попс на ръка, за деня, който избереш. На сайта избираш колко голяма да е кутията, пълниш я с вкусове и форми и виждаш цената, докато избираш. После я пращаш с едно съобщение във Viber или WhatsApp, а сладкарите ти отговарят. Сайтът е на български и на английски.',
  },
  related: ['a-el-key', 'ilindenche', 'onova-za-kuhnyata'],
})
