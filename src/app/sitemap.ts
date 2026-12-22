import type { MetadataRoute } from 'next'

import {
  modifiedDate,
  processingChanges,
  privacyChanges,
  termsChanges,
} from '@/lib/legal'
import { paths } from '@/lib/paths'
import { projects } from '@/lib/projects'
import { absolute, languagesOf } from '@/lib/seo'

// lastModified comes from real content dates only; Google ignores
// priority and changefreq, so they are left out.
export default function sitemap(): MetadataRoute.Sitemap {
  const newest = projects
    .map((p) => p.updatedAt)
    .sort()
    .at(-1)

  return [
    { url: absolute(paths.home()), lastModified: newest },
    { url: absolute(paths.projects()), lastModified: newest },
    ...projects
      .filter((p) => !p.seo?.noindex)
      .map((p) => ({
        url: absolute(paths.project(p.slug)),
        lastModified: p.updatedAt,
      })),
    ...[paths.about(), paths.english()].map((path) => ({
      url: absolute(path),
      alternates: languagesOf(path, absolute),
    })),
    {
      url: absolute(paths.privacy()),
      lastModified: modifiedDate(privacyChanges),
    },
    { url: absolute(paths.terms()), lastModified: modifiedDate(termsChanges) },
    {
      url: absolute(paths.processing()),
      lastModified: modifiedDate(processingChanges),
    },
  ]
}
