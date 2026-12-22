import { ogSize, siteOgImage } from '@/lib/og'
import { projects } from '@/lib/projects'
import { site } from '@/lib/site'

const line = `${site.author.latinName}, web developer in ${site.author.latinCity}.`

export const alt = `${site.latinName}: ${line}`
export const size = ogSize
export const contentType = 'image/png'

export default function Image() {
  return siteOgImage(projects, line)
}
