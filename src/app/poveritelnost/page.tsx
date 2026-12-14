import type { Metadata } from 'next'

import { Name } from '@/components/inline'
import { JsonLd } from '@/components/json-ld'
import {
  ChangeList,
  ControllerEmail as Email,
  Facts,
  LegalPage,
  type LegalSection,
} from '@/components/legal/legal-page'
import { kafetoPrivacy } from '@/content/legal/kafeto'
import { klientitePrivacy } from '@/content/legal/klientite'
import { kuhnyataPrivacy } from '@/content/legal/kuhnyata'
import { smetkataPrivacy } from '@/content/legal/smetkata'
import { controller, effectiveDate, privacyChanges } from '@/lib/legal'
import { paths } from '@/lib/paths'
import { legalPageGraph, pageMeta } from '@/lib/seo'

const title = 'Поверителност'

export const metadata: Metadata = pageMeta({
  path: paths.privacy(),
  title: 'Поверителност: как пазя данните ти',
  description:
    'Какво пази Акаунтът на онова за, защо, при кои доставчици, колко време и как да го изтриеш. Без реклами и без проследяващи бисквитки.',
})

const sections: LegalSection[] = [
  {
    id: 'koy-sam-az',
    title: 'Кой съм аз',
    body: (
      <>
        <p>
          Администратор на личните ти данни съм аз,{' '}
          <Name>{controller.name}</Name>, като физическо лице. Отговарям за
          Акаунта, за onovaza.com и за данните на всеки мой проект на поддомейн
          на onovaza.com. Сайтовете, които съм правил за клиенти, не са част от
          това.
        </p>
        <Facts
          rows={[
            ['Име', <Name key="name">{controller.name}</Name>],
            ['Имейл за лични данни', <Email key="email" />],
            ['Адрес за кореспонденция', controller.address],
          ]}
        />
        <p>
          Нямам длъжностно лице по защита на данните. За всичко пиши направо на
          мен.
        </p>
      </>
    ),
  },
  {
    id: 'nakratko',
    title: 'Накратко',
    body: (
      <ul>
        <li>
          Акаунтът е една самоличност за всички проекти на онова за. Всеки
          проект пази своите данни отделно.
        </li>
        <li>Не продавам данни.</li>
        <li>Няма реклами.</li>
        <li>Няма проследяващи бисквитки.</li>
        <li>
          Можеш да изтриеш данните си от един проект или целия си Акаунт, когато
          поискаш.
        </li>
      </ul>
    ),
  },
  {
    id: 'akauntat',
    title: 'Акаунтът',
    body: (
      <>
        <p>
          Влизаш на onovaza.com/vhod с имейл и код или с Google. Ако имейлът е
          нов, Акаунтът се създава в същата стъпка. Акаунтът се пази при Clerk и
          съдържа:
        </p>
        <ul>
          <li>имейл, име и снимка на профила;</li>
          <li>връзката с Google акаунта ти, ако влизаш с Google;</li>
          <li>сесиите ти: устройство, браузър, IP адрес и кога си влизал.</li>
        </ul>
        <p>
          Clerk праща и имейлите с кода за вход. Самият onovaza.com няма своя
          база данни и не пази нищо за теб извън Акаунта.
        </p>
        <h3 id="danni-ot-google">Данни от Google</h3>
        <p>
          Ако избереш „Вход с Google“, Google те пита дали позволяваш да сподели
          с онова за името, имейла и снимката на профила ти. Други данни от
          Google не искам и не получавам.
        </p>
        <ul>
          <li>
            <strong>Как ги взимам:</strong> само когато влизаш с Google, през
            Clerk и стандартния вход на Google.
          </li>
          <li>
            <strong>За какво ги ползвам:</strong> имейлът е за входа и за да те
            разпознае Акаунтът. Името и снимката се виждат в Акаунта ти и в
            проектите, които ползваш. За нищо друго.
          </li>
          <li>
            <strong>Къде ги пазя:</strong> в Акаунта ти при Clerk.
          </li>
          <li>
            <strong>С кого ги споделям:</strong> само с доставчиците в „Кой
            обработва данните“ и само за да работи входът. Не ги продавам, не ги
            ползвам за реклами и не обучавам AI модели с тях.
          </li>
          <li>
            <strong>Как ги изтриваш:</strong> с Изтрий Акаунта на
            onovaza.com/akaunt. Можеш и да махнеш достъпа на онова за от{' '}
            <a href="https://myaccount.google.com/permissions">
              myaccount.google.com/permissions
            </a>
            . Това спира входа с Google, но не изтрива Акаунта.
          </li>
        </ul>
        <p>
          Ползването на данни от Google следва{' '}
          <a href="https://developers.google.com/terms/api-services-user-data-policy">
            Google API Services User Data Policy
          </a>
          , включително изискванията за ограничено ползване (Limited Use).
        </p>
      </>
    ),
  },
  {
    id: 'osnovaniya',
    title: 'Защо и на какво основание',
    body: (
      <>
        <Facts
          rows={[
            [
              'Да имаш Акаунт и да влизаш с него',
              'Договор (чл. 6, пар. 1, б. „б“ от GDPR): без тези данни Акаунтът не може да работи.',
            ],
            [
              'Данните, които пазиш в проект',
              'Договор (чл. 6, пар. 1, б. „б“): пазя ги, защото ти си поискал проектът да ги пази.',
            ],
            [
              'Сигурност на входа, защита от злоупотреби, технически логове',
              'Легитимен интерес (чл. 6, пар. 1, б. „е“): да пазя Акаунтите и проектите от чужд достъп и от претоварване.',
            ],
            [
              'Данни за плащане, когато проект има платен план',
              'Законово задължение (чл. 6, пар. 1, б. „в“): счетоводните записи, които законът изисква.',
            ],
          ]}
        />
        <p>
          Нищо не обработвам на основание съгласие. Няма автоматизирани решения
          и профилиране.
        </p>
      </>
    ),
  },
  {
    id: 'obrabotvashti',
    title: 'Кой обработва данните',
    body: (
      <>
        <p>
          Работя с няколко доставчика. Те обработват данните от мое име и само
          за да работят Акаунтът и проектите.
        </p>
        <ul>
          <li>
            <strong>Clerk</strong> (Clerk, Inc., САЩ): Акаунтът, входът, сесиите
            и имейлите с кода. Пренос: Рамката за защита на данните между ЕС и
            САЩ, със стандартни договорни клаузи като резерва. Clerk ползва свои
            подизпълнители, например Cloudflare за защита от ботове при вход (
            <a href="https://clerk.com/legal/subprocessors">списък</a>).
          </li>
          <li>
            <strong>Google</strong> (Google LLC, САЩ): входът с Google, ако го
            избереш. За Google акаунта ти Google е отделен администратор и
            отговаря по своята политика за поверителност.
          </li>
          <li>
            <strong>Convex</strong> (Convex, Inc., САЩ): базата данни, файловете
            и сървърната логика на проектите. Самият onovaza.com не го ползва.
            Пренос: стандартни договорни клаузи.
          </li>
          <li>
            <strong>Vercel</strong> (Vercel Inc., САЩ): хостингът на onovaza.com
            и на проектите. Вижда IP адреса ти и коя страница отваряш. Пренос:
            Рамката за защита на данните между ЕС и САЩ, със стандартни
            договорни клаузи като резерва.
          </li>
          <li>
            <strong>ImprovMX</strong> (ImprovMX Inc., САЩ, сървъри в ЕС и САЩ):
            пренасочва писмата до {controller.email} към пощата ми. Минава само
            писмото, което ти ми пращаш.
          </li>
        </ul>
        <p>
          Доставчиците, които ползва само един проект (например за разчитане на
          снимки, плащания или известия), са описани в раздела на проекта. Ако
          искаш копие от клаузите за пренос, пиши ми на <Email />.
        </p>
      </>
    ),
  },
  {
    id: 'kolko-vreme',
    title: 'Колко време',
    body: (
      <ul>
        <li>
          <strong>Акаунтът:</strong> докато не го изтриеш с Изтрий Акаунта. Това
          изтрива и данните ти във всеки проект.
        </li>
        <li>
          <strong>Данните в един проект:</strong> докато не ги изтриеш с Изтрий
          данните в проекта или не изтриеш Акаунта.
        </li>
        <li>
          <strong>Техническите логове</strong> при Clerk и Vercel: за кратко,
          според техните срокове.
        </li>
        <li>
          <strong>Писмата до мен:</strong> докато са нужни за въпроса ти.
        </li>
      </ul>
    ),
  },
  {
    id: 'biskvitki',
    title: 'Бисквитки',
    body: (
      <>
        <p>
          Банер за бисквитки няма, защото не е нужен. Единствените бисквитки са
          на Clerk и са строго необходими за входа: без тях не можеш да влезеш.
          За такива бисквитки законът не иска съгласие.
        </p>
        <ul>
          <li>
            <code>__client</code> на clerk.onovaza.com: пази входа ти.
          </li>
          <li>
            <code>__session</code>: кратък ключ (за 60 секунди), по който всеки
            проект разбира, че си ти.
          </li>
          <li>
            <code>__client_uat</code>: кога си влязъл. По него менюто на
            onovaza.com решава дали да покаже „Вход“ или „Акаунт“.
          </li>
        </ul>
        <p>
          Имената може да имат добавка в края, например{' '}
          <code>__session_abc</code>. Няма рекламни и проследяващи бисквитки.
          Ако някой проект брои посещения, прави го без бисквитки. Ако някога
          добавя друга бисквитка, първо ще обновя тази страница.
        </p>
        <p>
          Освен бисквитките, onovaza.com пази в браузъра ти една буква: първата
          от името ти (или от имейла), за кръгчето до „Акаунт“ в менюто. Стои в
          хранилището на браузъра (<code>localStorage</code>) под името{' '}
          <code>onova-za:initial</code>, не се праща никъде и се трие, когато
          излезеш.
        </p>
      </>
    ),
  },
  {
    id: 'pravata-ti',
    title: 'Правата ти',
    body: (
      <>
        <p>Имаш право:</p>
        <ul>
          <li>да видиш какви данни пазя за теб;</li>
          <li>да ги поправиш;</li>
          <li>да ги изтриеш;</li>
          <li>да ограничиш обработването им;</li>
          <li>да ги получиш във файл, който можеш да пренесеш другаде;</li>
          <li>
            да възразиш срещу обработването на основание легитимен интерес.
          </li>
        </ul>
        <p>
          Повечето става сам: от onovaza.com/akaunt и от раздела „Данни“ във
          всеки проект. За всичко останало пиши на <Email />. Отговарям до един
          месец. Ако въпросът е сложен, мога да удължа срока с още два месеца,
          като ти кажа защо.
        </p>
        <p>
          Можеш да подадеш жалба и до Комисията за защита на личните данни:
          София 1592, бул. „Проф. <Name>Цветан Лазаров</Name>“ № 2,{' '}
          <a href="https://www.cpdp.bg">cpdp.bg</a>.
        </p>
      </>
    ),
  },
  {
    id: 'zadalzhitelno',
    title: 'Задължително ли е',
    body: (
      <p>
        Не. Акаунт ти трябва само ако искаш някой проект да пази данни за теб.
        Без Акаунт можеш да разглеждаш onovaza.com и частите от проектите, които
        не пазят нищо, но не можеш да пазиш данни. За Акаунт трябва имейл: без
        него няма как да влезеш.
      </p>
    ),
  },
  {
    id: 'vazrast',
    title: 'Възраст',
    body: (
      <p>
        Акаунт може да има само човек на 18 или повече години. Ако разбера, че
        Акаунт е на по-малък, ще го изтрия.
      </p>
    ),
  },
  // Project sections. Each project's migration plan adds its own section
  // right after this intro, before that project's cutover, with a stable
  // anchor (`ProjectAnchor`) that its footer or "Данни" screen links to.
  // The text lives in `src/content/legal/<anchor>.tsx`, built with
  // `projectPrivacySection`, which keeps the same headings in the same order
  // for every project (#31, decision 13). Never add an empty section ahead of
  // time.
  {
    id: 'proektite',
    title: 'Проектите',
    body: (
      <p>
        Всеки проект, който ползва Акаунта, добавя тук свой раздел с едни и същи
        точки: какво пази, защо, къде и при кои доставчици, колко време, как да
        изтеглиш и изтриеш данните си и какво е специално за него.
      </p>
    ),
  },
  smetkataPrivacy,
  klientitePrivacy,
  kuhnyataPrivacy,
  kafetoPrivacy,
  {
    id: 'promeni',
    title: 'Промени',
    body: (
      <>
        <p>
          Когато променя нещо важно, ще го видиш на onovaza.com/akaunt и на
          страницата за вход в продължение на 30 дни. Датата горе е винаги на
          последната версия.
        </p>
        <ChangeList changes={privacyChanges} />
      </>
    ),
  },
]

export default function PrivacyPage() {
  return (
    <LegalPage
      title={title}
      lead="Какво пазя за теб, защо, къде и как да го изтриеш. Важи за onovaza.com и за моите проекти на неговите поддомейни."
      changes={privacyChanges}
      sections={sections}
      head={
        <JsonLd
          data={legalPageGraph({
            path: paths.privacy(),
            name: title,
            dateModified: effectiveDate(privacyChanges),
          })}
        />
      }
    />
  )
}
