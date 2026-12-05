import { describe, expect, it } from 'vitest'
import { ADVICE } from './advice'
import { PERSONAL } from './personal'
import { MINI, TOPICS, miniByTopic } from './topics'
import { LOVE_LINES } from './loveLines'
import { gtext, type Gender } from '../lib/gender'

const combos: [Gender, Gender][] = [['m', 'm'], ['m', 'f'], ['f', 'm'], ['f', 'f']]
const unique = (ids: string[]) => expect(new Set(ids).size).toBe(ids.length)

/** Every Arabic string in the content, so the gender check can sweep them all. */
function allArabic(): string[] {
  return [
    ...ADVICE.map((q) => q.text.ar),
    ...PERSONAL.flatMap((q) => [q.self.ar, q.guess.ar, ...q.options.ar]),
    ...TOPICS.map((t) => t.name.ar),
    ...MINI.flatMap((m) => [m.q.ar, ...m.options.ar, ...(m.follow ? [m.follow.q.ar, ...m.follow.options.ar] : [])]),
    ...LOVE_LINES.map((l) => l.ar),
  ]
}

describe('content', () => {
  it('has the agreed amounts', () => {
    expect(ADVICE).toHaveLength(120)
    expect(PERSONAL).toHaveLength(90)
    expect(TOPICS).toHaveLength(100)
    expect(LOVE_LINES).toHaveLength(40)
    const multi = PERSONAL.filter((q) => q.multi).length
    expect(multi).toBeGreaterThanOrEqual(25)
    expect(multi).toBeLessThanOrEqual(35)
  })

  it('uses unique ids everywhere', () => {
    unique(ADVICE.map((q) => q.id))
    unique(PERSONAL.map((q) => q.id))
    unique(TOPICS.map((t) => t.id))
    unique(MINI.map((m) => m.id))
  })

  it('keeps the ten v1 topics', () => {
    const ids = TOPICS.map((t) => t.id)
    for (const id of ['food', 'love', 'drama', 'jealousy', 'death', 'travel', 'laughter', 'dancing', 'crying', 'sports']) expect(ids).toContain(id)
  })

  it('gives every topic at least six items, all pointing at a real topic', () => {
    for (const t of TOPICS) expect(miniByTopic(t.id).length, t.id).toBeGreaterThanOrEqual(6)
    const ids = new Set(TOPICS.map((t) => t.id))
    for (const m of MINI) expect(ids.has(m.topic), m.id).toBe(true)
  })

  it('has matching Arabic and English options and quiz answers in range', () => {
    for (const q of PERSONAL) {
      expect(q.options.ar.length, q.id).toBe(q.options.en.length)
      expect(q.options.ar.length, q.id).toBeGreaterThanOrEqual(q.multi ? 5 : 3)
    }
    for (const m of MINI) {
      expect(m.options.ar.length, m.id).toBe(m.options.en.length)
      if (m.answer !== undefined) expect(m.answer < m.options.ar.length, m.id).toBe(true)
      if (m.follow) expect(m.follow.options.ar.length, m.id).toBe(m.follow.options.en.length)
    }
  })

  it('starts every advice scenario the same way', () => {
    for (const q of ADVICE) expect(q.text.ar.startsWith('تنصح[|ي]ني بإيه لو'), q.id).toBe(true)
  })

  it('leaves no gender markup behind for any pair of players', () => {
    for (const s of allArabic()) {
      for (const [r, p] of combos) {
        const out = gtext(s, r, p)
        expect(/[[\]<>|]/.test(out), `${s} → ${out}`).toBe(false)
      }
    }
  })

  it('puts {name} in every guess question', () => {
    for (const q of PERSONAL) {
      expect(q.guess.ar.includes('{name}'), q.id).toBe(true)
      expect(q.guess.en.includes('{name}'), q.id).toBe(true)
    }
  })
})
