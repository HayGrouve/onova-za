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
    line: 'You fill a box with cake pops, see the price and order on Viber. In Bulgarian and English.',
    client: 'Pops and Love',
    alt: 'The home page: “Cake pops to order.” in large Bulgarian letters, next to a vase of glazed cake pops and a “See the flavours” button.',
    altOnPhone:
      'Filling a box on a phone: six cake pops, two of each of three flavours, for €15.00, and the three shapes with their prices.',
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
  silhouette: 'cakepops',
  search: [
    'кутия',
    'вкусове',
    'поръчка',
    'сладки',
    'десерт',
    'какао',
    'подарък',
    'рожден ден',
    'Viber',
    'WhatsApp',
    'box',
    'order',
    'sweets',
    'dessert',
    'gift',
  ],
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
      caption: 'Докосваш кейк попс и той ти се представя.',
    },
    {
      src: box,
      frame: 'phone',
      hangsOnPhone: true,
      alt: 'Кутия с 6 броя с по два кейк попс Какао, Червено кадифе и Фънфети, цена 15,00 €, а под Фънфети трите форми с цените им.',
      caption: 'Слагаш по колко искаш от всеки вкус и избираш формата.',
    },
    {
      src: order,
      frame: 'phone',
      alt: 'Готовата кутия с цена 15,00 €, избор на дата и бутони „Изпрати във Viber“, WhatsApp, „Копирай“ и „Обади се“.',
      caption:
        'Готовата кутия се отваря във Viber. Остава да натиснеш „Изпрати“.',
    },
  ],
  story: {
    task: 'Pops and Love правят кейк попс на ръка и сами поемат всяка поръчка. Трябваше им сайт, на който човек сам си реди кутията и им я праща.',
    done: [
      {
        title: 'Кутия, която се реди на сайта',
        text: 'От 6 до 24 броя, в шест вкуса и три форми. Цената се смята, докато избираш.',
      },
      {
        title: 'Поръчка с едно съобщение',
        text: 'Готовата кутия се отваря във Viber или WhatsApp с написано съобщение. Ако чатът е празен, текстът вече е копиран.',
      },
      {
        title: 'Дати, които стават',
        text: 'Календарът не приема ден, който е твърде скоро или в който не работят.',
      },
      {
        title: 'Вкусове, които се представят',
        text: 'Докосваш кейк попс и той ти казва какъв е: „Здравей, аз съм Какао.“',
      },
      {
        title: 'Два езика',
        text: 'Целият сайт е на български и на английски.',
      },
    ],
    notMine: 'Логото си е тяхно. Аз само го прерисувах за сайта.',
    can: [
      '**Който поръчва,** може да остави кутията недовършена. Тя го чака на същото устройство 24 часа.',
      '**Сладкарите** получават готовата поръчка във Viber или WhatsApp, с бройките по вкус и форма.',
    ],
  },
  related: ['a-el-key', 'ilindenche', 'onova-za-kuhnyata'],
})
