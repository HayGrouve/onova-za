import { STATUSES } from '@/content/taxonomy'
import type { Project } from '@/lib/project-schema'

// A project's Статус, always as the word.
export function Status({ status }: { status: Project['status'] }) {
  return <span className="chip">{STATUSES[status].label}</span>
}
