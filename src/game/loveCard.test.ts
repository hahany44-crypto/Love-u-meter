import { describe, expect, it } from 'vitest'
import { historyUrl, pairFromParam } from './loveCard'
import { LOVE_LINES } from '../content/loveLines'

describe('love card', () => {
  it('links to the same history page whatever the order of the two players', () => {
    const u = historyUrl('https://x.app', 'bbb', 'aaa')
    expect(u).toBe('https://x.app/history?pair=aaa_bbb')
    expect(historyUrl('https://x.app', 'aaa', 'bbb')).toBe(u)
  })

  it('reads the partner from a pair param only when I am in it', () => {
    expect(pairFromParam('aaa_bbb', 'aaa')).toBe('bbb')
    expect(pairFromParam('aaa_bbb', 'bbb')).toBe('aaa')
    expect(pairFromParam('aaa_bbb', 'ccc')).toBeNull()
    expect(pairFromParam(null, 'aaa')).toBeNull()
  })

  it('has 40 love lines in both languages', () => {
    expect(LOVE_LINES).toHaveLength(40)
    for (const l of LOVE_LINES) expect(l.ar && l.en).toBeTruthy()
  })
})
