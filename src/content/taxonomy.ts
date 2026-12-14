// Facets every project is described by. Labels are the Bulgarian words shown
// in the UI; keys are stable ids used in data, URLs and CSS hooks.

// `one` and `all` say the Статус inside a sentence, about one project or
// about every one of several: "1 проект, на живо", "7 проекта, всичките на
// живо".
export const STATUSES = {
  live: {
    label: 'На живо',
    hint: 'Работи и се ползва.',
    one: 'на живо',
    all: 'всичките на живо',
  },
  building: {
    label: 'В правене',
    hint: 'Работя по него в момента.',
    one: 'в правене',
    all: 'всичките в правене',
  },
  experiment: {
    label: 'Експеримент',
    hint: 'Проба, която може и да не порасне.',
    one: 'експеримент',
    all: 'всичките експерименти',
  },
  archived: {
    label: 'Архив',
    hint: 'Не се поддържа. Стои тук за спомен и за пример.',
    one: 'в архива',
    all: 'всичките в архива',
  },
} as const

export const OWNERS = {
  own: { label: 'Мое', plural: 'Мои' },
  client: { label: 'За клиент', plural: 'За клиенти' },
} as const

export const TYPES = {
  app: { label: 'Приложение' },
  site: { label: 'Сайт' },
  system: { label: 'Система' },
  desktop: { label: 'Десктоп' },
} as const

// Topics feed "related projects" today and topic pages once a topic has 3+
// projects. Never shown on cards.
export const TOPICS = {
  pari: 'пари',
  hrana: 'храна',
  kafe: 'кафе',
  kod: 'код',
  pochivka: 'почивка',
  svatba: 'сватба',
  avto: 'коли',
  zhivotni: 'животни',
  dom: 'дом',
  biznes: 'малък бизнес',
} as const
