import { defineProject } from '@/lib/project-schema'

import cover from './cover.webp'
import listPhone from './list-phone.webp'
import listing from './listing.webp'
import search from './search.webp'
import searchPhone from './search-phone.webp'

export default defineProject({
  slug: 'onova-za-imotite',
  name: 'Онова за имотите',
  za: 'имотите',
  pitch: 'Вади обявите от imot.bg в чист списък и на карта, с цена на м².',
  description:
    'Търсиш в imot.bg и събираш всички обяви на едно място: списък, карта по квартали и села, цена на м², история на цените и лични бележки.',
  en: {
    za: 'house hunting',
    line: 'Pulls the listings from imot.bg into one clean list and a map, with the price per square metre.',
  },
  owner: 'own',
  type: 'app',
  status: 'live',
  topics: ['dom', 'pari'],
  years: { from: 2026 },
  updatedAt: '2026-12-22',
  seo: { title: 'Онова за имотите: обявите от imot.bg на карта' },
  links: {
    live: 'https://imotite.onovaza.com',
    github: 'https://github.com/HayGrouve/onova-za-imotite',
  },
  hue: 350,
  silhouette: 'house',
  search: [
    'обяви',
    'жилище',
    'апартаменти',
    'квартира',
    'къща',
    'къщи',
    'вила',
    'парцели',
    'гаражи',
    'под наем',
    'карта',
    'квартали',
    'imot.bg',
    'listings',
    'apartments',
    'houses',
    'rent',
    'property',
    'map',
  ],
  cover: {
    src: cover,
    frame: 'browser',
    alt: 'Вили за продан в област Габрово: списък със снимки, площ, двор и цена на м², а до него карта с кръгове по села, оцветени по цена на м².',
    onPhone: {
      src: listPhone,
      alt: 'Четири вили за продан в Ловеч на телефон: снимка, площ, двор и цена на м² за всяка, от 30 000 € нагоре, а долу е бутонът „Карта“.',
    },
  },
  screens: [
    {
      src: search,
      frame: 'browser',
      alt: 'Търсенето в imot.bg вътре в приложението: продажби, къща и вила, град Ловеч и списък с районите, с бутон „Търси и импортирай“.',
      caption:
        'Попълваш същите филтри като в imot.bg и всички обяви влизат вътре.',
      onPhone: {
        src: searchPhone,
        alt: 'Търсенето в imot.bg на телефон: избрани са „Продажби“, „Къща“ и „Вила“, а най-долу е бутонът „Търси и импортирай“.',
        caption:
          'Избираш какво търсиш, както в imot.bg, и всички обяви влизат вътре.',
      },
    },
    {
      src: listing,
      frame: 'browser',
      alt: 'Обява за вила в Ловеч: първата от 16 снимки с миниатюри отдолу, цена 30 000 € и 667 €/м², площ, двор, етаж и година на строеж.',
      caption:
        'Всички снимки и данни на обявата, без да скачаш по табове. Контактите на брокера са размазани.',
    },
  ],
  body: {
    about:
      'Когато търсиш жилище или къща в imot.bg, бързо се давиш в десетки отворени табове. Тук задаваш търсенето и всички обяви влизат с пълните снимки и описания. Сортираш по цена на м², гледаш ги на карта и веднага виждаш кои са поевтинели.',
  },
  related: ['onova-za-klientite', 'onova-za-smetkata'],
})
