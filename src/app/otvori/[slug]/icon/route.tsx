import { shortcutIcon } from '@/components/app-drawer/shortcut-icon'
import { shortcutProjects } from '@/lib/app-drawer'
import { getProject, projects } from '@/lib/projects'

// The picture of a shortcut on the installed hub's icon (manifest.ts).
export const dynamic = 'force-static'
export const dynamicParams = false

export function generateStaticParams() {
  return shortcutProjects(projects).map(({ slug }) => ({ slug }))
}

export async function GET(
  _request: Request,
  { params }: RouteContext<'/otvori/[slug]/icon'>,
) {
  const project = getProject((await params).slug)
  if (!project) return new Response(null, { status: 404 })
  return shortcutIcon(project)
}
