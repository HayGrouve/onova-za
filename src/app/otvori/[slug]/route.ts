import { launchTarget } from '@/lib/app-drawer'
import { getProject, projects } from '@/lib/projects'

// /otvori/<slug> opens a project from the hub's own address. A shortcut on
// the installed hub's icon needs one: its URL has to be inside the manifest's
// scope, and the projects live on hosts of their own. It goes where the
// drawer goes. Built once, so a launch waits for no function; any other slug
// is a 404.
export const dynamic = 'force-static'
export const dynamicParams = false

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }))
}

export async function GET(
  _request: Request,
  { params }: RouteContext<'/otvori/[slug]'>,
) {
  const project = getProject((await params).slug)
  if (!project) return new Response(null, { status: 404 })
  return new Response(null, {
    // Temporary: a project may move, and a phone must not remember the old
    // address for good.
    status: 307,
    headers: {
      Location: launchTarget(project),
      'X-Robots-Tag': 'noindex',
    },
  })
}
