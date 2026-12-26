import type { Project } from './project-schema'

// What the project hangs decides how it stands: a desktop screenshot is wide,
// a phone's is tall, and an outline with nothing on it is bare.
export type Kind = 'wide' | 'tall' | 'bare'

export const kindOf = (p: Pick<Project, 'cover'>): Kind =>
  !p.cover ? 'bare' : p.cover.frame === 'phone' ? 'tall' : 'wide'

export type HungProject = Project & { cover: NonNullable<Project['cover']> }

// The one thing that hangs in the hero, as the example of what "онова за"
// means: the first of my own with a screenshot. The work for clients starts
// right under it with screenshots of its own.
export const heroProject = (
  projects: readonly Project[],
): HungProject | undefined =>
  projects.find(
    (p): p is HungProject =>
      p.owner === 'own' && Boolean(p.cover) && p.status !== 'archived',
  )
