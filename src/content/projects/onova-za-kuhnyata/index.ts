import { defineProject } from '@/lib/project-schema'

import home from './home.webp'
import homePhone from './home-phone.webp'
import cook from './cook.webp'
import plan from './plan.webp'

export default defineProject({
  slug: 'onova-za-kuhnyata',
  name: 'Онова за кухнята',
  za: 'кухнята',
  pitch: 'От линк с рецепта до меню за седмицата и готов списък за магазина.',
  description:
    'Лична готварска книга: добавяш рецепти само с линк, редиш седмичното меню и вадиш списък за магазина. С режим за готвене стъпка по стъпка.',
  en: {
    za: 'the kitchen',
    line: 'Save a recipe from a link, plan the week’s meals, and the shopping list writes itself.',
  },
  owner: 'own',
  type: 'app',
  status: 'live',
  topics: ['hrana', 'dom'],
  years: { from: 2025 },
  updatedAt: '2026-12-22',
  news: [
    {
      date: '2026-12-15',
      text: 'Докато пишеш рецепта, виждаш кой ще може да я чете.',
    },
  ],
  seo: { title: 'Онова за кухнята: рецепти и меню за седмицата' },
  uiLanguage: 'bg',
  links: {
    live: 'https://kuhnyata.onovaza.com',
    github: 'https://github.com/HayGrouve/onova-za-kuhnyata',
  },
  akaunt: {
    subdomain: 'kuhnyata',
    download: '/profile/edit',
    notInDownload:
      'Снимките на рецептите не са вътре: има само линкове към тях, а те спират, щом изтриеш Акаунта. Запази преди това всяка снимка, която ти трябва.',
  },
  hue: 125,
  silhouette: 'pot',
  search: [
    'рецепти',
    'рецепта',
    'готвене',
    'готварска книга',
    'меню',
    'списък за магазина',
    'пазаруване',
    'храна',
    'закуска',
    'обяд',
    'вечеря',
    'продукти',
    'калории',
    'recipes',
    'cooking',
    'meals',
    'dinner',
    'food',
    'shopping list',
  ],
  cover: {
    src: home,
    frame: 'browser',
    alt: 'Началната страница на Онова за кухнята: търсене по продукти и най-новата рецепта, баница със сирене и готови кори.',
    onPhone: {
      src: homePhone,
      alt: 'Онова за кухнята на телефон: „Какво ще готвим?“, търсене по рецепта или продукти и най-новата рецепта, баница със снимка.',
    },
  },
  screens: [
    {
      src: plan,
      frame: 'browser',
      alt: 'Планът за седмицата: закуска, обяд и вечеря за всеки ден от понеделник до неделя, 21 различни ястия като мекици, таратор и сарми.',
      caption:
        'Редиш седмицата на ръка или с един бутон, а списъкът за магазина излиза от нея. Пробни данни.',
    },
    {
      src: cook,
      frame: 'browser',
      alt: 'Режимът за готвене на баница: стъпка 7 от 8 на цял екран, с таймер за 30 минути и бутони „Назад“ и „Напред“.',
      caption:
        'Само текущата стъпка на цял екран, а минутите в текста стават таймер. Пробен Акаунт.',
    },
  ],
  body: {
    about:
      'Рецептите ти сигурно са пръснати из отметки, скрийншоти и пратени линкове в чатове. Тук ги събираш само с един линк, подреждаш какво ще ядете през седмицата и списъкът за магазина излиза сам. Докато готвиш, екранът показва само текущата стъпка.',
  },
  related: ['onova-za-kafeto', 'onova-za-smetkata'],
})
