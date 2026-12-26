// Every published project, in editorial order: own work first, newest and
// most alive on top, then client work, live before building. Adding a project
// means one folder, one line here and a shape (README.md, "Add a project").
// The home page keeps this order in both of its lists, and the first app with
// a screenshot hangs in the hero (heroProject in lib/board.ts).
import aElKey from './projects/a-el-key'
import dictum from './projects/dictum'
import ilindenche from './projects/ilindenche'
import onovaZaKlientite from './projects/onova-za-klientite'
import onovaZaImotite from './projects/onova-za-imotite'
import onovaZaKafeto from './projects/onova-za-kafeto'
import onovaZaKuhnyata from './projects/onova-za-kuhnyata'
import onovaZaSmetkata from './projects/onova-za-smetkata'
import popsAndLove from './projects/pops-and-love'
import spisakZaKamping from './projects/spisak-za-kamping'

export const registry = [
  onovaZaSmetkata,
  onovaZaImotite,
  onovaZaKuhnyata,
  spisakZaKamping,
  onovaZaKafeto,
  dictum,
  onovaZaKlientite,
  popsAndLove,
  aElKey,
  ilindenche,
]
