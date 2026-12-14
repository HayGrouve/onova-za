// The name of a group of projects, set like a shelf title on the home page.
// With a single group the label says nothing new, so it stays for screen
// readers only (and still names the table under it).
export function GroupHeading({
  id,
  only = false,
  children,
}: {
  id: string
  only?: boolean
  children: string
}) {
  return (
    <h2
      id={id}
      className={
        only
          ? 'sr-only'
          : 'font-display mb-4 text-[clamp(1.75rem,3vw,2.25rem)] leading-none font-extrabold tracking-[-0.005em]'
      }
    >
      {children}
    </h2>
  )
}
