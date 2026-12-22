import type { Shot } from '@/lib/project-schema'

// How the screens after the cover hang on a wide page: windows each on their
// own, phones up to three in a row. Four phones make two pairs, so nobody
// ends up alone.
export function screenRows(screens: readonly Shot[]): Shot[][] {
  const rows: Shot[][] = []
  let phones: Shot[] = []
  const flush = () => {
    const most = phones.length === 4 ? 2 : 3
    for (let i = 0; i < phones.length; i += most) {
      rows.push(phones.slice(i, i + most))
    }
    phones = []
  }
  for (const shot of screens) {
    if (shot.frame === 'phone') {
      phones.push(shot)
    } else {
      flush()
      rows.push([shot])
    }
  }
  flush()
  return rows
}
