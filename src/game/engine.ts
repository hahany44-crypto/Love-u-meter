import { ADVICE } from '../content/advice'
import { PERSONAL } from '../content/personal'
import { TOPICS, miniById as findMini, miniByTopic } from '../content/topics'
import type { TopicId } from '../content/types'

// ---------------------------------------------------------------- types

export type Plan = {
  l1Suggest: { host: string[]; guest: string[] } // suggestions offered to each asker, 5 each
  l2: { host: string[]; guest: string[] } // 5 each; host[i] is a question ABOUT the host
  topics: TopicId[] // the 10 words this game ranks
  mini: Record<TopicId, string[]> // 5 mini items for each of those 10, used for whichever topic wins
  seed: number
}

export type Scores = {
  l1: number
  l2: number
  l3: number
  total: number
  topic: TopicId
  sharedTop: TopicId[]
  miniAgree: number
  miniTotal: number
}

export type Room = {
  id: string
  host_id: string
  guest_id: string
  user_low: string
  user_high: string
  lang: 'ar' | 'en'
  status: 'invited' | 'active' | 'finished' | 'declined' | 'cancelled'
  step: number
  plan: Plan
  scores: Scores | null
  background_url: string | null
  created_at: string
  finished_at: string | null
}

export type Answer = { room_id: string; user_id: string; step_key: string; value: any }

export type StepKind =
  | 'welcome'
  | 'l1_intro' | 'l1_ask' | 'l1_advise' | 'l1_rate' | 'l1_result'
  | 'l2_intro' | 'l2_self' | 'l2_guess' | 'l2_reveal' | 'l2_result'
  | 'l3_intro' | 'l3_rank' | 'l3_result' | 'l3_mini' | 'l3_mini_reveal'
  | 'final'

export type Step = { key: string; kind: StepKind; level: 0 | 1 | 2 | 3 | 4; i: number }

export const PER_LEVEL = 5
export const TOPICS_PER_GAME = 10

// ---------------------------------------------------------------- steps

export function buildSteps(): Step[] {
  const s: Step[] = [{ key: 'welcome', kind: 'welcome', level: 0, i: 0 }]
  s.push({ key: 'l1_intro', kind: 'l1_intro', level: 1, i: 0 })
  for (let i = 0; i < PER_LEVEL; i++) {
    s.push({ key: `l1_ask_${i}`, kind: 'l1_ask', level: 1, i })
    s.push({ key: `l1_advise_${i}`, kind: 'l1_advise', level: 1, i })
    s.push({ key: `l1_rate_${i}`, kind: 'l1_rate', level: 1, i })
  }
  s.push({ key: 'l1_result', kind: 'l1_result', level: 1, i: 0 })
  s.push({ key: 'l2_intro', kind: 'l2_intro', level: 2, i: 0 })
  for (let i = 0; i < PER_LEVEL; i++) {
    s.push({ key: `l2_self_${i}`, kind: 'l2_self', level: 2, i })
    s.push({ key: `l2_guess_${i}`, kind: 'l2_guess', level: 2, i })
    s.push({ key: `l2_reveal_${i}`, kind: 'l2_reveal', level: 2, i })
  }
  s.push({ key: 'l2_result', kind: 'l2_result', level: 2, i: 0 })
  s.push({ key: 'l3_intro', kind: 'l3_intro', level: 3, i: 0 })
  s.push({ key: 'l3_rank', kind: 'l3_rank', level: 3, i: 0 })
  s.push({ key: 'l3_result', kind: 'l3_result', level: 3, i: 0 })
  for (let i = 0; i < PER_LEVEL; i++) {
    s.push({ key: `l3_mini_${i}`, kind: 'l3_mini', level: 3, i })
    s.push({ key: `l3_mini_reveal_${i}`, kind: 'l3_mini_reveal', level: 3, i })
  }
  s.push({ key: 'final', kind: 'final', level: 4, i: 0 })
  return s
}

export const STEPS = buildSteps()
export const FINAL_STEP = STEPS.length - 1

// ---------------------------------------------------------------- random

export function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function hashStr(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}

export function shuffle<T>(arr: T[], rnd: () => number): T[] {
  const a = arr.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Display order for a multiple-choice item, stable for everyone in the room. */
export function optionOrder(roomId: string, itemId: string, n: number) {
  return shuffle([...Array(n).keys()], mulberry32(hashStr(roomId + itemId)))
}

/** Unseen first; only when the pool runs dry do we reuse seen ones. */
function pick(pool: string[], isUsed: (id: string) => boolean, n: number, rnd: () => number, avoid: string[] = []) {
  const fresh = shuffle(pool.filter((id) => !isUsed(id) && !avoid.includes(id)), rnd)
  const seen = shuffle(pool.filter((id) => isUsed(id) && !avoid.includes(id)), rnd)
  const rest = shuffle(avoid.filter((id) => pool.includes(id)), rnd)
  return [...fresh, ...seen, ...rest].slice(0, n)
}

export function makePlan(hostId: string, guestId: string, used: Set<string>): Plan {
  const seed = Math.floor(Math.random() * 2 ** 31)
  const rnd = mulberry32(seed)
  const adviceIds = ADVICE.map((q) => q.id)
  const sHost = pick(adviceIds, (id) => used.has(id), PER_LEVEL, rnd)
  const sGuest = pick(adviceIds, (id) => used.has(id), PER_LEVEL, rnd, sHost)
  const personalIds = PERSONAL.map((q) => q.id)
  const host = pick(personalIds, (id) => used.has(`${id}:${hostId}`), PER_LEVEL, rnd)
  const guest = pick(personalIds, (id) => used.has(`${id}:${guestId}`), PER_LEVEL, rnd, host)
  const topics = pick(TOPICS.map((t) => t.id), (id) => used.has(`topic:${id}`), TOPICS_PER_GAME, rnd)
  const mini: Record<TopicId, string[]> = {}
  for (const t of topics) {
    mini[t] = pick(miniByTopic(t).map((m) => m.id), (id) => used.has(id), PER_LEVEL, rnd)
  }
  return { l1Suggest: { host: sHost, guest: sGuest }, l2: { host, guest }, topics, mini, seed }
}

/** Question ids to mark as seen once a game ends. */
export function usedIdsForGame(room: Room, topic: TopicId, answers: Answer[] = []): string[] {
  const p = room.plan
  const sent = answers
    .filter((a) => a.step_key.startsWith('l1_ask_') && typeof a.value?.sid === 'string')
    .map((a) => a.value.sid as string)
  return [
    ...new Set(sent),
    ...p.l2.host.map((id) => `${id}:${room.host_id}`),
    ...p.l2.guest.map((id) => `${id}:${room.guest_id}`),
    ...p.topics.map((t) => `topic:${t}`),
    ...(p.mini[topic] ?? []),
  ]
}

// ---------------------------------------------------------------- lookups

export const personalById = (id: string) => PERSONAL.find((q) => q.id === id)!
export const miniById = (id: string) => findMini(id)!

export function answerOf(answers: Answer[], userId: string, key: string) {
  return answers.find((a) => a.user_id === userId && a.step_key === key)?.value
}

/** The personal question a given player answers about themself at index i. */
export function selfQuestionFor(room: Room, userId: string, i: number) {
  return personalById(userId === room.host_id ? room.plan.l2.host[i] : room.plan.l2.guest[i])
}

// ---------------------------------------------------------------- scoring

export function level1Score(room: Room, answers: Answer[]) {
  const r: number[] = []
  for (let i = 0; i < PER_LEVEL; i++) {
    for (const uid of [room.host_id, room.guest_id]) {
      const v = answerOf(answers, uid, `l1_rate_${i}`)?.rating
      if (typeof v === 'number') r.push(v)
    }
  }
  return r.length ? Math.round(r.reduce((a, b) => a + b, 0) / r.length) : 0
}

export const MAX_PICKS = 3

/** Single questions keep one pick; multi questions toggle up to MAX_PICKS. */
export function togglePick(picks: number[], i: number, multi: boolean): number[] {
  if (!multi) return [i]
  if (picks.includes(i)) return picks.filter((x) => x !== i)
  return picks.length >= MAX_PICKS ? picks : [...picks, i]
}

/** Picks stored in an answer: `{ choices }` (v2) or `{ choice }` (v1). */
export function choicesOf(v: any): number[] {
  if (Array.isArray(v?.choices)) return v.choices
  return typeof v?.choice === 'number' ? [v.choice] : []
}

/** Share of a guess that is right: correct picks / max(owner's picks, guesser's picks). */
export function questionScore(truth: number[], guess: number[]): number {
  const n = Math.max(truth.length, guess.length)
  if (!n) return 0
  return guess.filter((x) => truth.includes(x)).length / n
}

/** How well `guesser` guessed the partner's own answer at index i (0..1). */
export function guessScore(room: Room, answers: Answer[], guesser: string, i: number): number {
  const partner = guesser === room.host_id ? room.guest_id : room.host_id
  const truth = choicesOf(answerOf(answers, partner, `l2_self_${i}`))
  const guess = choicesOf(answerOf(answers, guesser, `l2_guess_${i}`))
  return questionScore(truth, guess)
}

export function level2Score(room: Room, answers: Answer[]) {
  let sum = 0
  for (let i = 0; i < PER_LEVEL; i++) {
    sum += guessScore(room, answers, room.host_id, i) + guessScore(room, answers, room.guest_id, i)
  }
  return Math.round((sum / (PER_LEVEL * 2)) * 100)
}

export function rankings(room: Room, answers: Answer[]) {
  const a: TopicId[] | undefined = answerOf(answers, room.host_id, 'l3_rank')?.order
  const b: TopicId[] | undefined = answerOf(answers, room.guest_id, 'l3_rank')?.order
  return { a, b }
}

/**
 * Compatibility of two rankings (Spearman footrule): 100% for identical lists,
 * 0% for exact opposites.
 */
export function rankCompat(a: TopicId[], b: TopicId[]) {
  const n = a.length
  let d = 0
  for (const t of a) d += Math.abs(a.indexOf(t) - b.indexOf(t))
  const max = Math.floor((n * n) / 2)
  return Math.round((1 - d / max) * 100)
}

/** First shared love: the topic both players place highest (by the worse of the two ranks). */
export function sharedTopic(a: TopicId[], b: TopicId[]): TopicId {
  return [...a].sort((x, y) => {
    const mx = Math.max(a.indexOf(x), b.indexOf(x))
    const my = Math.max(a.indexOf(y), b.indexOf(y))
    if (mx !== my) return mx - my
    return a.indexOf(x) + b.indexOf(x) - (a.indexOf(y) + b.indexOf(y))
  })[0]
}

export function sharedTop(a: TopicId[], b: TopicId[], k = 3) {
  return a.slice(0, k).filter((t) => b.slice(0, k).includes(t))
}

export function miniAgreement(room: Room, answers: Answer[], topic: TopicId) {
  let agree = 0
  let total = 0
  ;(room.plan.mini[topic] ?? []).forEach((id, i) => {
    const item = miniById(id)
    const x = answerOf(answers, room.host_id, `l3_mini_${i}`)
    const y = answerOf(answers, room.guest_id, `l3_mini_${i}`)
    if (!x || !y) return
    total++
    // For a quiz, "together" means both got it right; for a preference, same pick.
    const same = item.answer !== undefined ? x.choice === item.answer && y.choice === item.answer : x.choice === y.choice
    if (same) agree++
    if (item.follow) {
      total++
      if (x.follow === y.follow) agree++
    }
  })
  return { agree, total }
}

export function computeScores(room: Room, answers: Answer[]): Scores {
  const l1 = level1Score(room, answers)
  const l2 = level2Score(room, answers)
  const { a, b } = rankings(room, answers)
  const l3 = a && b ? rankCompat(a, b) : 0
  const topic = a && b ? sharedTopic(a, b) : room.plan.topics[0]
  const m = miniAgreement(room, answers, topic)
  return {
    l1,
    l2,
    l3,
    total: Math.round((l1 + l2 + l3) / 3),
    topic,
    sharedTop: a && b ? sharedTop(a, b) : [],
    miniAgree: m.agree,
    miniTotal: m.total,
  }
}

// ---------------------------------------------------------------- verdicts

export function verdict(score: number, lang: 'ar' | 'en') {
  const v =
    score >= 85 ? { ar: 'توأم روح ❤️‍🔥', en: 'Soulmates ❤️‍🔥' }
    : score >= 70 ? { ar: 'متناغمين جدًا 💞', en: 'Beautifully in sync 💞' }
    : score >= 55 ? { ar: 'ماشيين حلو مع بعض 💗', en: 'Growing well together 💗' }
    : score >= 40 ? { ar: 'في أرض مشتركة تستاهل تتبني 🌱', en: 'Real common ground to build on 🌱' }
    : { ar: 'لسه بتكتشفوا بعض 🔍', en: 'Still discovering each other 🔍' }
  return v[lang]
}
