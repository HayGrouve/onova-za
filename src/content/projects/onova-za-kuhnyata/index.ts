import { defineProject } from '@/lib/project-schema'

import home from './home.webp'
import cook from './cook.webp'
import plan from './plan.webp'

export default defineProject({
  slug: 'onova-za-kuhnyata',
  name: 'Онова за кухнята',
  za: 'кухнята',
  pitch:
    'Рецептите, менюто за седмицата и списъкът за пазаруване на едно място.',
  description:
    'Лична готварска книга: запазваш и внасяш рецепти, планираш седмичното меню и правиш списък за пазаруване. Има режим за готвене без разсейване.',
  owner: 'own',
  type: 'app',
  status: 'live',
  topics: ['hrana', 'dom'],
  years: { from: 2025 },
  updatedAt: '2026-12-15',
  seo: { title: 'Онова за кухнята: рецепти и меню за седмицата' },
  uiLanguage: 'bg',
  links: {
    live: 'https://kuhnyata.onovaza.com',
    github: 'https://github.com/HayGrouve/onova-za-kuhnyata',
  },
  akaunt: { subdomain: 'kuhnyata', download: '/profile/edit' },
  featured: true,
  hue: 125,
  cover: {
    src: home,
    frame: 'browser',
    alt: 'Началната страница на Онова за кухнята: търсене по продукти и най-новата рецепта, баница със сирене и готови кори.',
  },
  screens: [
    {
      src: plan,
      frame: 'browser',
      alt: 'Планът за седмицата: закуска, обяд и вечеря за всеки ден от понеделник до неделя, 21 различни ястия като мекици, таратор и сарми.',
      caption:
        'Менюто за седмицата, на ръка или с един бутон. От него става и списъкът за пазаруване. Пробни данни.',
    },
    {
      src: cook,
      frame: 'browser',
      alt: 'Режимът за готвене на баница: стъпка 7 от 8 на цял екран, с таймер за 30 минути и бутони „Назад“ и „Напред“.',
      caption:
        'Докато готвиш, на екрана е само една стъпка, а времето в нея пуска таймер. Пробен Акаунт.',
    },
  ],
  body: {
    about:
      'Онова за кухнята събира рецептите, които иначе са разпилени по отметки, снимки на екрана и бележки в телефона. Внасяш рецепта от сайт с линк, правиш менюто за седмицата и от него излиза списъкът за пазаруване. Докато готвиш, на екрана е само следващата стъпка.',
  },
  related: ['onova-za-kafeto', 'onova-za-smetkata'],
})
