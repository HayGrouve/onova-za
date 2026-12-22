import type { Route } from 'next'

// Every internal URL is built here so cards, sitemap, canonicals and
// structured data can never disagree.
export const paths = {
  home: () => '/' as Route,
  projects: () => '/proekti' as Route,
  project: (slug: string) => `/proekti/${slug}` as Route,
  // Straight into a project, from the installed hub's icon.
  launch: (slug: string) => `/otvori/${slug}` as Route,
  about: () => '/za-men' as Route,
  // The one page in English.
  english: () => '/en' as Route,
  // Вход sends you back to `redirectUrl` (path and query) afterwards.
  vhod: (redirectUrl?: string) =>
    (redirectUrl
      ? `/vhod?redirect_url=${encodeURIComponent(redirectUrl)}`
      : '/vhod') as Route,
  akaunt: () => '/akaunt' as Route,
  privacy: () => '/poveritelnost' as Route,
  terms: () => '/usloviya' as Route,
  // The Art. 28 processing terms for businesses in Клиентите.
  processing: () => '/obrabotvane-na-danni' as Route,
}
