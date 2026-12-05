import { useEffect, useRef, useState } from 'react'
import type { Lang } from '../content/types'
import type { Room } from '../game/engine'
import { topicById } from '../content/topics'
import { LOVE_LINES } from '../content/loveLines'
import { drawLoveCard, historyUrl, lineIndex, saveCard, type CardData } from '../game/loveCard'

const T = {
  title: { ar: 'كارت الحب بتاعكم 💌', en: 'Your love card 💌' },
  save: { ar: 'احفظ الكارت', en: 'Save the card' },
}

type Player = { id: string; name: string; username: string }

/** Builds the card from the couple's finished games (oldest first). */
export function cardDataFrom(lang: Lang, me: Player, partner: Player, finished: Room[]): CardData | null {
  const games = finished.filter((r) => r.scores && [r.host_id, r.guest_id].includes(partner.id) && [r.host_id, r.guest_id].includes(me.id))
  if (!games.length) return null
  const totals = games.map((r) => r.scores!.total)
  const count = new Map<string, number>()
  games.forEach((r) => r.scores!.sharedTop.forEach((t) => count.set(t, (count.get(t) ?? 0) + 1)))
  const top = [...count.entries()].sort((a, b) => b[1] - a[1])[0]?.[0]
  const line = LOVE_LINES[lineIndex(`${[me.id, partner.id].sort().join('')}${games.length}`, LOVE_LINES.length)][lang]
  return {
    lang,
    names: [me.name, partner.name],
    usernames: [me.username, partner.username],
    last: totals.at(-1)!,
    avg: Math.round(totals.reduce((a, b) => a + b, 0) / totals.length),
    games: games.length,
    topTopic: top ? `${topicById(top).emoji} ${topicById(top).name[lang]}` : undefined,
    line,
    qrUrl: historyUrl(window.location.origin, me.id, partner.id),
  }
}

export function LoveCard({ data }: { data: CardData }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)
  const key = JSON.stringify(data)
  useEffect(() => {
    if (!ref.current) return
    setReady(false)
    drawLoveCard(ref.current, data).then(() => setReady(true))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  return (
    <section className="panel stack love-card" data-testid="love-card">
      <h3 className="tc">{T.title[data.lang]}</h3>
      <canvas ref={ref} className="card-canvas" aria-label={T.title[data.lang]} />
      <div className="tc">
        <button className="btn" disabled={!ready} onClick={() => ref.current && saveCard(ref.current)}>💾 {T.save[data.lang]}</button>
      </div>
    </section>
  )
}
