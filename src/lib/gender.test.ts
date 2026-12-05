import { describe, expect, it } from 'vitest'
import { gtext } from './gender'

describe('gtext', () => {
  it('uses the feminine form for a female reader', () => {
    expect(gtext('بتحب[|ي]', 'f')).toBe('بتحبي')
  })
  it('uses the masculine form for a male reader', () => {
    expect(gtext('إنت[|ي] بتحب[|ي]', 'm')).toBe('إنت بتحب')
  })
  it('resolves partner markers from the partner gender', () => {
    expect(gtext('{x} <بيحب|بتحب>', 'm', 'f')).toBe('{x} بتحب')
  })
  it('falls back to masculine when gender is unknown and never leaks markers', () => {
    const out = gtext('تنصح[|ي]ني و<هو|هي>')
    expect(out).toBe('تنصحني وهو')
    expect(out).not.toMatch(/[[\]<>|]/)
  })
  it('leaves English and stray pipes untouched', () => {
    expect(gtext('Who is it | you?', 'f', 'm')).toBe('Who is it | you?')
  })
})
