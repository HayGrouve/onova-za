import { ogSize, siteOgImage } from '@/lib/og'
import { projects } from '@/lib/projects'
import { site } from '@/lib/site'

const line = `${site.author.name}, уеб разработчик от ${site.author.city}.`

export const alt = `онова за: ${line}`
export const size = ogSize
export const contentType = 'image/png'

export default function Image() {
  return siteOgImage(projects, line)
}
