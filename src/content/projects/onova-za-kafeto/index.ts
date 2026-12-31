import { defineProject } from '@/lib/project-schema'

import shelf from './shelf.webp'
import brew from './brew.webp'
import brews from './brews.webp'
import icon from './icon.png'

export default defineProject({
  slug: 'onova-za-kafeto',
  name: 'Онова за кафето',
  za: 'кафето',
  pitch: 'Помни на колко се мели всяко кафе, за да не гадаеш наново.',
  description:
    'Дневник за мелене на специално кафе: снимаш пакета, записваш опитите и закачаш точната настройка. Записите се пазят в Акаунта ти на всяко устройство.',
  en: {
    za: 'coffee',
    line: 'Remembers the grind setting that worked for each bag of coffee, so you never have to guess again.',
  },
  owner: 'own',
  type: 'app',
  status: 'live',
  topics: ['kafe', 'hrana'],
  years: { from: 2026 },
  updatedAt: '2026-12-28',
  news: [
    {
      date: '2026-11-25',
      text: 'Дневникът вече е на български и влизаш в него с Акаунта си.',
    },
  ],
  seo: { title: 'Онова за кафето: дневник за мелене на кафе' },
  uiLanguage: 'bg',
  links: {
    live: 'https://kafeto.onovaza.com',
    github: 'https://github.com/HayGrouve/onova-za-kafeto',
  },
  akaunt: { subdomain: 'kafeto', keepsCopy: true, download: '/settings' },
  hue: 64,
  silhouette: 'cup',
  icon,
  search: [
    'дневник',
    'мелене',
    'мелачка',
    'рецепта',
    'еспресо',
    'аеропрес',
    'зърна',
    'grinder',
    'espresso',
    'beans',
    'coffee log',
  ],
  cover: {
    src: shelf,
    frame: 'phone',
    alt: 'Рафтът в Онова за кафето: последното варене на Decaf Huila, еспресо на настройка 1.5, а отдолу пакетите на рафта.',
  },
  screens: [
    {
      src: brews,
      frame: 'phone',
      alt: 'Етиопия Гуджи от пробна пекарна: закачената настройка 2 с доза 18 г и 38 г напитка, съвет след горчивия опит на 1.5, а отдолу опитите един по един.',
      caption: 'Опитите остават отдолу, а точната настройка стои най-отгоре.',
    },
    {
      src: brew,
      frame: 'phone',
      alt: 'Записване на еспресо: смилане 1.75, рецепта 18 г към 37 г за 30 секунди, съотношение 1:2.1 и вкус „Балансирано“.',
      caption:
        'Записваш три неща за всяко кафе: мелене, рецепта и дали ти е харесало.',
    },
  ],
  sampleScreens: true,
  body: {
    about:
      'Купуваш си пак любимото кафе след три месеца и започваш от нулата: на 1.5 ли беше, или на 2? Тук записваш меленето и рецептата за всеки пакет, а настройката, с която е станало най-вкусно, стои най-отгоре. Всичко се пази в Акаунта ти, на всяко устройство.',
  },
  related: ['onova-za-kuhnyata', 'onova-za-smetkata'],
})
