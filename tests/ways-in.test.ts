import { describe, expect, it } from 'vitest'

import { waysIn } from '@/lib/ways-in'

const live = 'https://smetkata.onovaza.com/'
const download = 'https://github.com/HayGrouve/dictum/releases/latest'

describe('waysIn', () => {
  it('opens it where it lives before it downloads it', () => {
    const ways = waysIn({ links: { live, download } })
    expect(ways.map((w) => [w.kind, w.label, w.href])).toEqual([
      ['open', 'Отвори', live],
      ['download', 'Свали', download],
    ])
    expect(ways.map((w) => w.where)).toEqual([
      'на smetkata.onovaza.com',
      'от github.com',
    ])
  })

  it('offers only the ways there are', () => {
    expect(waysIn({ links: { download } }).map((w) => w.kind)).toEqual([
      'download',
    ])
    expect(waysIn({ links: { github: live } })).toEqual([])
  })
})
