import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { supabase, nameOf, type Profile, PROFILE_COLS } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import { t, useUiLang } from '../lib/i18n'
import { Stage } from '../components/ui'
import { TopNav } from './HomePage'
import { verdict, type Room } from '../game/engine'
import { topicById } from '../content/topics'
import type { Lang } from '../content/types'
import { LoveCard, cardDataFrom } from '../components/LoveCard'
import { pairFromParam } from '../game/loveCard'

const H = {
  title: { ar: 'تاريخ علاقتكم ❤️', en: 'Your story so far ❤️' },
  none: { ar: 'لسه مفيش ألعاب خلصت. العبوا أول لعبة وارجعوا هنا!', en: 'No finished games yet. Play your first one and come back!' },
  games: { ar: 'عدد الألعاب', en: 'Games played' },
  avg: { ar: 'المتوسط', en: 'Average' },
  best: { ar: 'أعلى نتيجة', en: 'Best score' },
  up: { ar: 'علاقتكم بتتحسن 📈 النتيجة طلعت {d} نقطة عن اللعبة اللي فاتت.', en: 'You are growing 📈 Up {d} points since last game.' },
  down: { ar: 'النتيجة نزلت {d} نقطة. محتاجين تقضوا وقت أكتر مع بعض وتتكلموا 💬', en: 'Down {d} points. Time to slow down, talk and spend more time together 💬' },
  flat: { ar: 'ثابتين على نفس المستوى. جرّبوا حاجة جديدة سوا عشان تكبّروا اللي بينكم 🌱', en: 'Holding steady. Try something new together to grow 🌱' },
  first: { ar: 'دي أول لعبة ليكم. العبوا تاني عشان تشوفوا اتطوّرتوا إزاي.', en: 'This is your first game. Play again to see how you grow.' },
  knowUp: { ar: 'بتعرفوا بعض أكتر من الأول 🔍', en: 'You know each other better than before 🔍' },
  knowDown: { ar: 'جرّبوا تسألوا بعض أسئلة عن تفاصيلكم اليومية 🔍', en: 'Ask each other more about the small daily things 🔍' },
  topics: { ar: 'الحاجات اللي بتجمعكم أكتر', en: 'What brings you together most' },
  with: { ar: 'مع', en: 'With' },
  date: { ar: 'التاريخ', en: 'Date' },
} satisfies Record<string, Record<Lang, string>>
const h = (l: Lang, k: keyof typeof H, d?: number) => H[k][l].replace('{d}', String(d ?? ''))

export default function HistoryPage() {
  const lang = useUiLang()
  const { profile } = useAuth()
  const [params, setParams] = useSearchParams()
  const [rooms, setRooms] = useState<Room[]>([])
  const [people, setPeople] = useState<Record<string, Profile>>({})
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    if (!profile) return
    ;(async () => {
      const { data } = await supabase.from('rooms').select('*').eq('status', 'finished').order('finished_at', { ascending: true }).limit(500)
      const list = (data ?? []) as Room[]
      setRooms(list)
      const ids = [...new Set(list.flatMap((r) => [r.host_id, r.guest_id]))]
      if (ids.length) {
        const { data: ps } = await supabase.from('profiles').select(PROFILE_COLS).in('id', ids)
        setPeople(Object.fromEntries((ps ?? []).map((p) => [p.id, p])))
      }
      setLoaded(true)
    })()
  }, [profile])

  const partners = useMemo(() => {
    if (!profile) return []
    const seen = new Map<string, number>()
    rooms.forEach((r) => seen.set(r.host_id === profile.id ? r.guest_id : r.host_id, +new Date(r.finished_at ?? r.created_at)))
    return [...seen.entries()].sort((a, b) => b[1] - a[1]).map(([id]) => id)
  }, [rooms, profile])

  if (!profile) return null
  const partner = pairFromParam(params.get('pair'), profile.id) || params.get('with') || partners[0]
  const games = rooms.filter((r) => r.scores && [r.host_id, r.guest_id].includes(partner))
  const totals = games.map((r) => r.scores!.total)
  const avg = totals.length ? Math.round(totals.reduce((a, b) => a + b, 0) / totals.length) : 0
  const last = totals.at(-1) ?? 0
  const prev = totals.at(-2)
  const delta = prev === undefined ? null : last - prev
  const l2s = games.map((r) => r.scores!.l2)
  const topicCount = new Map<string, number>()
  games.forEach((r) => r.scores!.sharedTop.forEach((tp) => topicCount.set(tp, (topicCount.get(tp) ?? 0) + 1)))
  const topTopics = [...topicCount.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3)

  return (
    <>
      <Stage />
      <TopNav />
      <div className="page stack" style={{ gap: 20 }}>
        <h2 className="tc">{h(lang, 'title')}</h2>

        {partners.length > 1 && (
          <div className="row wrap" style={{ justifyContent: 'center' }}>
            <span className="muted">{h(lang, 'with')}:</span>
            {partners.map((p) => (
              <button key={p} className={`btn sm ${p === partner ? '' : 'ghost'}`} onClick={() => setParams({ with: p })}>{nameOf(people[p])}</button>
            ))}
          </div>
        )}

        {loaded && games.length === 0 && (
          <div className="panel tc stack">
            <p>{h(lang, 'none')}</p>
            <div><Link className="btn" to="/">{t(lang, 'home')}</Link></div>
          </div>
        )}

        {games.length > 0 && (
          <>
            <div className="tc"><h3>{nameOf(profile)} ❤️ {nameOf(people[partner])}</h3></div>
            <div className="score-row">
              <div className="score-box"><b>{games.length}</b><span>{h(lang, 'games')}</span></div>
              <div className="score-box"><b>{avg}%</b><span>{h(lang, 'avg')}</span></div>
              <div className="score-box"><b>{Math.max(...totals)}%</b><span>{h(lang, 'best')}</span></div>
            </div>

            <div className="panel stack">
              <p style={{ margin: 0, fontWeight: 800, lineHeight: 1.8 }}>
                {delta === null ? h(lang, 'first') : delta >= 3 ? h(lang, 'up', delta) : delta <= -3 ? h(lang, 'down', -delta) : h(lang, 'flat')}
              </p>
              {l2s.length >= 2 && (
                <p className="muted" style={{ margin: 0 }}>{l2s.at(-1)! > l2s.at(-2)! ? h(lang, 'knowUp') : l2s.at(-1)! < l2s.at(-2)! ? h(lang, 'knowDown') : ''}</p>
              )}
              <Chart values={totals} />
            </div>

            {topTopics.length > 0 && (
              <div className="panel stack">
                <h3>{h(lang, 'topics')}</h3>
                <div className="pool">
                  {topTopics.map(([tp, n]) => (
                    <span key={tp} className="chip">{topicById(tp).emoji} {topicById(tp).name[lang]} ×{n}</span>
                  ))}
                </div>
              </div>
            )}

            {people[partner] && (() => {
              const d = cardDataFrom(
                lang,
                { id: profile.id, name: nameOf(profile), username: profile.username },
                { id: partner, name: nameOf(people[partner]), username: people[partner].username },
                games,
              )
              return d && <LoveCard data={d} />
            })()}

            <ul className="list">
              {games.slice().reverse().map((r) => (
                <li key={r.id}>
                  <span className="muted small">{new Date(r.finished_at ?? r.created_at).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                  <span className="small">{verdict(r.scores!.total, lang)}</span>
                  <b style={{ fontFamily: 'var(--display)', fontSize: '1.4rem' }}>{r.scores!.total}%</b>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </>
  )
}

function Chart({ values }: { values: number[] }) {
  const W = 600, HH = 200, P = 28
  const n = values.length
  const x = (i: number) => (n === 1 ? W / 2 : P + (i * (W - 2 * P)) / (n - 1))
  const y = (v: number) => HH - P - (v / 100) * (HH - 2 * P)
  const pts = values.map((v, i) => `${x(i)},${y(v)}`).join(' ')
  return (
    <svg className="chart" viewBox={`0 0 ${W} ${HH}`} role="img" aria-label="score history">
      <defs>
        <linearGradient id="areaGrad" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="rgba(227,23,62,.45)" />
          <stop offset="1" stopColor="rgba(227,23,62,0)" />
        </linearGradient>
      </defs>
      {[0, 50, 100].map((v) => (
        <g key={v}>
          <line className="grid" x1={P} x2={W - P} y1={y(v)} y2={y(v)} />
          <text x={4} y={y(v) + 4}>{v}</text>
        </g>
      ))}
      {n > 1 && <polygon className="area" points={`${x(0)},${y(0)} ${pts} ${x(n - 1)},${y(0)}`} />}
      {n > 1 && <polyline className="line" points={pts} />}
      {values.map((v, i) => <circle key={i} className="pt" cx={x(i)} cy={y(v)} r={5} />)}
    </svg>
  )
}
