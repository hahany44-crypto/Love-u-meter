export type Lang = 'ar' | 'en'
export type L = { ar: string; en: string }
export type LOpts = { ar: string[]; en: string[] }

/** Level 1 — both players answer the same open question, then rate each other. */
export type GeneralQ = { id: string; tone: 'deep' | 'funny' | 'light'; text: L }

/** Level 2 — a player answers about themselves; the partner then guesses. */
/** `multi`: the owner may pick 1–3 options, and so may the guesser. */
export type PersonalQ = { id: string; self: L; guess: L; options: LOpts; multi?: boolean }

export type TopicId =
  | 'food' | 'love' | 'drama' | 'jealousy' | 'death'
  | 'travel' | 'laughter' | 'dancing' | 'crying' | 'sports'

export type Topic = { id: TopicId; emoji: string; name: L }

/**
 * Level 3 mini-game item. With `answer` it is a quiz (both try to get it right);
 * without it, it is a preference (do you two agree?). `follow` adds a second,
 * preference-only part, e.g. "would you eat it tonight?".
 */
export type MiniItem = {
  id: string
  topic: TopicId
  emoji: string
  q: L
  options: LOpts
  answer?: number
  follow?: { q: L; options: LOpts }
}
