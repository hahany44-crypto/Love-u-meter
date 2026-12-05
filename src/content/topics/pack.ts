import type { MiniItem, Topic } from '../types'

/**
 * Compact topic rows. Each item is one string:
 *   "emoji | question ar | question en | options ar ; … | options en ; … | answer?"
 * With an answer index it is a quiz (the right option is usually first; options are
 * shuffled per room); without one it is a preference question.
 */
export type TopicRow = [id: string, emoji: string, ar: string, en: string, items: string[]]

export function pack(rows: TopicRow[]): { topics: Topic[]; mini: MiniItem[] } {
  const topics: Topic[] = []
  const mini: MiniItem[] = []
  for (const [id, emoji, ar, en, items] of rows) {
    topics.push({ id, emoji, name: { ar, en } })
    items.forEach((line, i) => {
      const [em, qar, qen, oar, oen, ans] = line.split('|').map((x) => x.trim())
      mini.push({
        id: `${id}-${i + 1}`,
        topic: id,
        emoji: em,
        q: { ar: qar, en: qen },
        options: { ar: oar.split(';').map((x) => x.trim()), en: oen.split(';').map((x) => x.trim()) },
        ...(ans ? { answer: Number(ans) } : {}),
      })
    })
  }
  return { topics, mini }
}
