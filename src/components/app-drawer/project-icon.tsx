import styles from './project-icon.module.css'

// A project's own icon (Икона in GLOSSARY.md), rounded like on a phone.
// Decoration only: whatever holds it carries the name. Its size comes from
// --project-icon-size (3.5rem when not set).
export function ProjectIcon({ src }: { src: string }) {
  return (
    <span className={styles.tile} data-project-icon="" aria-hidden="true">
      {/* Already the size it is shown in, so nothing has to resize it. Drawn
          together with the sheet: it is here before that opens
          (use-icons-ahead.ts). */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" decoding="sync" draggable={false} />
    </span>
  )
}
