// A project that uses the Акаунт, as the /akaunt panel needs it.
export type PanelProject = {
  slug: string
  za: string
  hue: number
  origin: string
  // Where its data downloads from, when it can, what that download leaves
  // out, and what deleting the Акаунт also takes with it there (the project
  // schema has all three).
  download?: string
  notInDownload?: string
  deletes?: string
}
