import { describe, expect, it } from 'vitest'
import { STEPS, guessScore, level1Score, level2Score, makePlan, questionScore, togglePick, usedIdsForGame, type Answer, type Room } from './engine'
import { ADVICE } from '../content/advice'
import { TOPICS, miniById as miniLookup } from '../content/topics'
import { rankCompat, sharedTopic } from './engine'

const H = 'host-id', G = 'guest-id'
const room = (plan = makePlan(H, G, new Set())): Room => ({
  id: 'r1', host_id: H, guest_id: G, user_low: G, user_high: H, lang: 'ar', status: 'active',
  step: 0, plan, scores: null, background_url: null, created_at: '', finished_at: null,
})
const ans = (user_id: string, step_key: string, value: any): Answer => ({ room_id: 'r1', user_id, step_key, value })

describe('round one: تنصحني بإيه؟', () => {
  it('runs ask → advise → rate five times and has no old answer steps', () => {
    const keys = STEPS.filter((s) => s.level === 1 && /^l1_(ask|advise|rate)_/.test(s.key)).map((s) => s.key)
    const want = [0, 1, 2, 3, 4].flatMap((i) => [`l1_ask_${i}`, `l1_advise_${i}`, `l1_rate_${i}`])
    expect(keys).toEqual(want)
    expect(STEPS.some((s) => s.key.startsWith('l1_answer'))).toBe(false)
  })

  it('averages the ten ratings', () => {
    const r = room()
    const a: Answer[] = []
    for (let i = 0; i < 5; i++) {
      a.push(ans(H, `l1_rate_${i}`, { rating: 100 }))
      a.push(ans(G, `l1_rate_${i}`, { rating: 50 }))
    }
    expect(level1Score(r, a)).toBe(75)
  })

  it('gives each player five different, unseen suggestions', () => {
    const ids = ADVICE.map((q) => q.id)
    const used = new Set(ids.slice(0, ids.length - 12))
    const p = makePlan(H, G, used)
    expect(p.l1Suggest.host).toHaveLength(5)
    expect(p.l1Suggest.guest).toHaveLength(5)
    expect(p.l1Suggest.host.filter((x) => p.l1Suggest.guest.includes(x))).toEqual([])
    for (const id of [...p.l1Suggest.host, ...p.l1Suggest.guest]) expect(used.has(id)).toBe(false)
  })

  it('marks only the suggestions that were actually sent as used', () => {
    const r = room()
    const sent = r.plan.l1Suggest.host[2]
    const a = [ans(H, 'l1_ask_0', { text: 'x', sid: sent }), ans(G, 'l1_ask_0', { text: 'my own' })]
    const used = usedIdsForGame(r, 'love', a)
    expect(used).toContain(sent)
    expect(used.filter((id) => r.plan.l1Suggest.guest.includes(id))).toEqual([])
  })
})

describe('round two: multi-select', () => {
  it('scores a question as correct / max(owner picks, guess picks)', () => {
    expect(questionScore([2, 5], [2, 1])).toBe(0.5)
    expect(questionScore([2], [2])).toBe(1)
    expect(questionScore([1, 2], [0, 1, 2, 3, 4, 5])).toBe(2 / 6)
    expect(questionScore([1], [])).toBe(0)
    expect(questionScore([], [])).toBe(0)
  })

  it('reads choices per guesser and averages all ten for the level', () => {
    const r = room()
    const a: Answer[] = []
    for (let i = 0; i < 5; i++) {
      a.push(ans(H, `l2_self_${i}`, { choices: [1, 2] }))
      a.push(ans(G, `l2_self_${i}`, { choices: [0] }))
      a.push(ans(G, `l2_guess_${i}`, { choices: [1, 3] })) // half of host's answer
      a.push(ans(H, `l2_guess_${i}`, { choices: [0] })) // all of guest's answer
    }
    expect(guessScore(r, a, G, 0)).toBe(0.5)
    expect(guessScore(r, a, H, 0)).toBe(1)
    expect(level2Score(r, a)).toBe(75)
  })

  it('never holds more than 3 picks, and single questions hold exactly one', () => {
    let p: number[] = []
    for (const i of [0, 1, 2, 3, 4]) p = togglePick(p, i, true)
    expect(p).toEqual([0, 1, 2])
    expect(togglePick(p, 1, true)).toEqual([0, 2])
    expect(togglePick([4], 2, false)).toEqual([2])
  })

  it('still understands a v1 single-choice answer', () => {
    const r = room()
    const a = [ans(H, 'l2_self_0', { choice: 3 }), ans(G, 'l2_guess_0', { choice: 3 })]
    expect(guessScore(r, a, G, 0)).toBe(1)
  })
})

describe('round three: 10 topics from the pool', () => {
  it('plans 10 distinct topics, each with 5 of its own mini items', () => {
    const p = makePlan(H, G, new Set())
    expect(p.topics).toHaveLength(10)
    expect(new Set(p.topics).size).toBe(10)
    expect(Object.keys(p.mini).sort()).toEqual([...p.topics].sort())
    for (const t of p.topics) {
      expect(p.mini[t]).toHaveLength(5)
      for (const id of p.mini[t]) expect(miniLookup(id)?.topic).toBe(t)
    }
  })

  it('prefers unseen topics and still fills 10 when all were seen', () => {
    const all = new Set(TOPICS.map((t) => `topic:${t.id}`))
    expect(makePlan(H, G, all).topics).toHaveLength(10)
    const seenButTen = new Set(TOPICS.slice(10).map((t) => `topic:${t.id}`))
    expect(makePlan(H, G, seenButTen).topics.sort()).toEqual(TOPICS.slice(0, 10).map((t) => t.id).sort())
  })

  it('records the 10 shown topics as used', () => {
    const r = room()
    const used = usedIdsForGame(r, r.plan.topics[0], [])
    for (const t of r.plan.topics) expect(used).toContain(`topic:${t}`)
  })

  it('ranks and finds the shared topic on any id list', () => {
    const a = ['x1', 'x2', 'x3', 'x4', 'x5', 'x6', 'x7', 'x8', 'x9', 'x10']
    const b = ['x3', 'x1', 'x2', 'x4', 'x5', 'x6', 'x7', 'x8', 'x9', 'x10']
    expect(rankCompat(a, a)).toBe(100)
    expect(rankCompat(a, [...a].reverse())).toBe(0)
    expect(sharedTopic(a, b)).toBe('x1')
  })
})
