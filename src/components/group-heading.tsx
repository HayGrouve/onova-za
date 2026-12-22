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
          : 'font-display mb-4 text-[clamp(1.5rem,2.6vw,2rem)] leading-none font-extrabold'
      }
    >
      {children}
    </h2>
  )
}
