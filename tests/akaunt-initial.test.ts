import { describe, expect, it } from 'vitest'

import { initialOf } from '@/lib/akaunt-initial'

describe('initialOf', () => {
  it('takes the first letter of the name, in capitals', () => {
    expect(initialOf('Цветомир Цеков', 'c@primer.bg')).toBe('Ц')
    expect(initialOf('  мария', null)).toBe('М')
    expect(initialOf('Ana')).toBe('A')
  })

  it('falls back to the email when there is no name', () => {
    expect(initialOf(null, 'petar@primer.bg')).toBe('P')
    expect(initialOf('   ', 'petar@primer.bg')).toBe('P')
  })

  it('is empty when there is nothing to show', () => {
    expect(initialOf()).toBe('')
    expect(initialOf(null, '')).toBe('')
    expect(initialOf('_ _')).toBe('')
  })
})
