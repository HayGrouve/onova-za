import { ogSize, siteOgImage } from '@/lib/og'
import { projects } from '@/lib/projects'
import { site } from '@/lib/site'

const line = `“The thing for…” by ${site.author.latinName}, web developer.`

export const alt = `онова за: ${line}`
export const size = ogSize
export const contentType = 'image/png'

export default function Image() {
  return siteOgImage(projects, line)
}
