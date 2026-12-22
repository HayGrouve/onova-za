import type { MetadataRoute } from 'next'

import {
  DRAWER_QUERY_PARAM,
  SHORTCUT_ICON_PX,
  shortcutProjects,
} from '@/lib/app-drawer'
import { paths } from '@/lib/paths'
import { projects } from '@/lib/projects'
import { site } from '@/lib/site'

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: site.name,
    short_name: site.name,
    description: 'Малки и големи приложения и сайтове. Всяко е за нещо.',
    lang: 'bg',
    start_url: `/?${DRAWER_QUERY_PARAM}=1`,
    scope: '/',
    display: 'standalone',
    background_color: '#1a69a4',
    theme_color: '#1a69a4',
    icons: [
      {
        src: '/manifest-icon/192',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/manifest-icon/512',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/manifest-icon/maskable',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
    shortcuts: shortcutProjects(projects).map((p) => ({
      name: `Онова за ${p.za}`,
      // What fits under a finger: "Сметката".
      short_name: p.za[0].toLocaleUpperCase('bg') + p.za.slice(1),
      url: paths.launch(p.slug),
      // One picture for both: it runs to the edges and keeps to the middle.
      icons: (['any', 'maskable'] as const).map((purpose) => ({
        src: `${paths.launch(p.slug)}/icon`,
        sizes: `${SHORTCUT_ICON_PX}x${SHORTCUT_ICON_PX}`,
        type: 'image/png',
        purpose,
      })),
    })),
  }
}
