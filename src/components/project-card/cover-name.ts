// The name a project page gives its cover, so a card's well (or the home
// stage) can morph into it: wrap that cover in
// <ViewTransition name={coverTransitionName(slug)} share="morph" default="none">.
export const coverTransitionName = (slug: string) => `cover-${slug}`
