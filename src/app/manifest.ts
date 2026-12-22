import type { MetadataRoute } from 'next'

import { DRAWER_QUERY_PARAM } from '@/lib/app-drawer'
import { site } from '@/lib/site'

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: site.name,
    short_name: site.name,
    description: 'Малки приложения и сайтове. Всяко е за нещо.',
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
  }
}
