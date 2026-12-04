import { useState } from 'react'
import type { Lang, TopicId } from '../content/types'
import { TOPICS, topicById } from '../content/topics'
import { Choice, Confetti, Meter, QuestionBox, Waiting } from '../components/ui'
import {
  PER_LEVEL, answerOf, computeScores, generalById, guessedRight, level1Score, level2Score,
  miniById, optionOrder, rankCompat, rankings, selfQuestionFor, sharedTopic, verdict,
  type Answer, type Room, type Scores, type Step,
} from './engine'
import { fill, g } from './strings'

export type Ctx = {
  room: Room
  answers: Answer[]
  me: string
  partnerId: string
  meName: string
  partnerName: string
  lang: Lang
  step: Step
  mine: any
  theirs: any
  busy: boolean
  submit: (value: any) => Promise<void>
  playAgain: () => void
  goHistory: () => void
  goHome: () => void
}

const nameFor = (c: Ctx, uid: string) => (uid === c.me ? c.meName : c.partnerName)

/** Shows the action button until I've acted, then "waiting for partner". */
function ReadyOrWait({ c, label, value = { ok: true }, disabled }: { c: Ctx; label: string; value?: any; disabled?: boolean }) {
  if (c.mine) return <Waiting text={g(c.lang, 'waitingFor', { name: c.partnerName })} />
  return (
    <div className="tc">
      <button className="btn big" disabled={c.busy || disabled} onClick={() => c.submit(value)}>{label}</button>
    </div>
  )
}

function Dots({ i }: { i: number }) {
  return (
    <div className="progress-dots" aria-label={`${i + 1} / ${PER_LEVEL}`}>
      {Array.from({ length: PER_LEVEL }, (_, k) => (
        <i key={k} className={k < i ? 'done' : k === i ? 'on' : ''} />
      ))}
    </div>
  )
}

// ---------------------------------------------------------------- welcome & intros

export function Welcome({ c }: { c: Ctx }) {
  return (
    <div className="play">
      <div className="tc stack" style={{ gap: 10 }}>
        <h1 className="hero-title">Love <span className="u">U</span> Meter</h1>
        <h2>{c.meName} ❤️ {c.partnerName}</h2>
        <p className="muted" style={{ maxWidth: 560, margin: '0 auto', lineHeight: 1.8 }}>{g(c.lang, 'welcomeBody')}</p>
      </div>
      <ReadyOrWait c={c} label={g(c.lang, 'ready')} />
    </div>
  )
}

export function Intro({ c, n }: { c: Ctx; n: 1 | 2 | 3 }) {
  const name = g(c.lang, n === 1 ? 'l1Name' : n === 2 ? 'l2Name' : 'l3Name')
  const body = g(c.lang, n === 1 ? 'l1Intro' : n === 2 ? 'l2Intro' : 'l3Intro')
  return (
    <div className="play">
      <div className="kicker">{g(c.lang, 'level')} {n}</div>
      <QuestionBox emoji={n === 1 ? '💬' : n === 2 ? '🔍' : '🤝'}>{name}</QuestionBox>
      <p className="tc" style={{ maxWidth: 600, margin: '0 auto', lineHeight: 1.9 }}>{body}</p>
      <ReadyOrWait c={c} label={g(c.lang, 'ready')} />
    </div>
  )
}

// ---------------------------------------------------------------- level 1

export function L1Answer({ c }: { c: Ctx }) {
  const q = generalById(c.room.plan.l1[c.step.i])
  const [text, setText] = useState('')
  return (
    <div className="play">
      <Dots i={c.step.i} />
      <QuestionBox>{q.text[c.lang]}</QuestionBox>
      {c.mine ? (
        <div className="stack">
          <div className="answer-card"><div className="who">{g(c.lang, 'sent')}</div><p>{c.mine.text}</p></div>
          <Waiting text={g(c.lang, 'waitingFor', { name: c.partnerName })} />
        </div>
      ) : (
        <div className="stack">
          <textarea className="input" placeholder={g(c.lang, 'writeAnswer')} value={text} maxLength={400} onChange={(e) => setText(e.target.value)} />
          <div className="tc">
            <button className="btn big" disabled={c.busy || !text.trim()} onClick={() => c.submit({ text: text.trim() })}>{g(c.lang, 'send')}</button>
          </div>
        </div>
      )}
    </div>
  )
}

const rateEmoji = (v: number) => (v >= 90 ? '😍' : v >= 70 ? '🥰' : v >= 50 ? '🙂' : v >= 30 ? '🤔' : '😅')

export function L1Rate({ c }: { c: Ctx }) {
  const q = generalById(c.room.plan.l1[c.step.i])
  const mineText = answerOf(c.answers, c.me, `l1_answer_${c.step.i}`)?.text
  const theirsText = answerOf(c.answers, c.partnerId, `l1_answer_${c.step.i}`)?.text
  const [v, setV] = useState(75)
  return (
    <div className="play">
      <Dots i={c.step.i} />
      <QuestionBox>{q.text[c.lang]}</QuestionBox>
      <div className="two">
        <div className="answer-card"><div className="who">{g(c.lang, 'yourAnswer')}</div><p>{mineText}</p></div>
        <div className="answer-card"><div className="who">{g(c.lang, 'answerOf', { name: c.partnerName })}</div><p>{theirsText}</p></div>
      </div>
      {c.mine ? (
        <Waiting text={g(c.lang, 'waitingFor', { name: c.partnerName })} />
      ) : (
        <div className="panel rate">
          <div className="tc">{g(c.lang, 'rateIt', { name: c.partnerName })}</div>
          <div className="val">{rateEmoji(v)} {v}%</div>
          <input type="range" min={0} max={100} step={5} value={v} onChange={(e) => setV(+e.target.value)} aria-label="rating" />
          <div className="tc">
            <button className="btn big" disabled={c.busy} onClick={() => c.submit({ rating: v })}>{g(c.lang, 'send')}</button>
          </div>
        </div>
      )}
    </div>
  )
}

export function L1Result({ c }: { c: Ctx }) {
  return (
    <div className="play">
      <div className="kicker">{g(c.lang, 'levelDone', { level: g(c.lang, 'l1Name') })}</div>
      <Meter value={level1Score(c.room, c.answers)} label={g(c.lang, 'l1ResultLbl')} />
      <ReadyOrWait c={c} label={g(c.lang, 'continue')} />
    </div>
  )
}

// ---------------------------------------------------------------- level 2

function OptionGrid({ opts, picked, onPick, disabled, states }: {
  opts: string[]; picked?: number; onPick?: (i: number) => void; disabled?: boolean; states?: (i: number) => 'right' | 'dim' | undefined
}) {
  const cls = opts.length === 12 ? 'options months' : opts.length > 6 ? 'options many' : 'options'
  return (
    <div className={cls}>
      {opts.map((o, i) => (
        <Choice key={i} index={i} label={o} selected={picked === i} state={states?.(i)} disabled={disabled} onClick={() => onPick?.(i)} />
      ))}
    </div>
  )
}

export function L2Self({ c }: { c: Ctx }) {
  const q = selfQuestionFor(c.room, c.me, c.step.i)
  const [pick, setPick] = useState<number | undefined>()
  const chosen = c.mine?.choice ?? pick
  return (
    <div className="play">
      <Dots i={c.step.i} />
      <div className="kicker">{g(c.lang, 'aboutYou')}</div>
      <QuestionBox>{q.self[c.lang]}</QuestionBox>
      <OptionGrid opts={q.options[c.lang]} picked={chosen} disabled={!!c.mine} onPick={setPick} />
      {c.mine ? <Waiting text={g(c.lang, 'waitingFor', { name: c.partnerName })} /> : (
        <div className="tc"><button className="btn big" disabled={c.busy || pick === undefined} onClick={() => c.submit({ choice: pick })}>{g(c.lang, 'send')}</button></div>
      )}
    </div>
  )
}

export function L2Guess({ c }: { c: Ctx }) {
  const q = selfQuestionFor(c.room, c.partnerId, c.step.i)
  const [pick, setPick] = useState<number | undefined>()
  const chosen = c.mine?.choice ?? pick
  return (
    <div className="play">
      <Dots i={c.step.i} />
      <div className="kicker">{g(c.lang, 'guessFor', { name: c.partnerName })}</div>
      <QuestionBox>{fill(q.guess[c.lang], { name: c.partnerName })}</QuestionBox>
      <OptionGrid opts={q.options[c.lang]} picked={chosen} disabled={!!c.mine} onPick={setPick} />
      {c.mine ? <Waiting text={g(c.lang, 'waitingFor', { name: c.partnerName })} /> : (
        <div className="tc"><button className="btn big" disabled={c.busy || pick === undefined} onClick={() => c.submit({ choice: pick })}>{g(c.lang, 'send')}</button></div>
      )}
    </div>
  )
}

function RevealOne({ c, owner }: { c: Ctx; owner: string }) {
  const guesser = owner === c.me ? c.partnerId : c.me
  const q = selfQuestionFor(c.room, owner, c.step.i)
  const opts = q.options[c.lang]
  const truth = answerOf(c.answers, owner, `l2_self_${c.step.i}`)?.choice
  const guess = answerOf(c.answers, guesser, `l2_guess_${c.step.i}`)?.choice
  const ok = guessedRight(c.room, c.answers, guesser, c.step.i)
  return (
    <div className="panel stack">
      <div className="tc" style={{ fontWeight: 800 }}>{fill(q.guess[c.lang], { name: nameFor(c, owner) })}</div>
      <div className="two">
        <div className="stack" style={{ gap: 6 }}>
          <span className="muted small">{g(c.lang, 'chose', { name: nameFor(c, owner) })}</span>
          <Choice index={truth} label={opts[truth]} state="right" disabled />
        </div>
        <div className="stack" style={{ gap: 6 }}>
          <span className="muted small">{g(c.lang, 'guessed', { name: nameFor(c, guesser) })}</span>
          <Choice index={guess} label={opts[guess]} selected={!ok} state={ok ? 'right' : undefined} disabled />
        </div>
      </div>
      <div className="tc"><span className={`badge ${ok ? 'yes' : 'no'}`}>{ok ? g(c.lang, 'right') : g(c.lang, 'wrong')}</span></div>
    </div>
  )
}

export function L2Reveal({ c }: { c: Ctx }) {
  return (
    <div className="play">
      <Dots i={c.step.i} />
      <RevealOne c={c} owner={c.partnerId} />
      <RevealOne c={c} owner={c.me} />
      <ReadyOrWait c={c} label={g(c.lang, 'next')} />
    </div>
  )
}

export function L2Result({ c }: { c: Ctx }) {
  const v = level2Score(c.room, c.answers)
  return (
    <div className="play">
      <div className="kicker">{g(c.lang, 'levelDone', { level: g(c.lang, 'l2Name') })}</div>
      <Meter value={v} label={g(c.lang, 'l2ResultLbl')} />
      <p className="tc muted">{g(c.lang, 'l2Correct', { n: Math.round(v / 10) })}</p>
      <ReadyOrWait c={c} label={g(c.lang, 'continue')} />
    </div>
  )
}

// ---------------------------------------------------------------- level 3

export function L3Rank({ c }: { c: Ctx }) {
  const [order, setOrder] = useState<TopicId[]>([])
  const left = TOPICS.filter((t) => !order.includes(t.id))
  const move = (i: number, d: -1 | 1) => {
    const o = order.slice()
    ;[o[i], o[i + d]] = [o[i + d], o[i]]
    setOrder(o)
  }
  if (c.mine) {
    return (
      <div className="play">
        <RankList lang={c.lang} order={c.mine.order} title={g(c.lang, 'yourRanking')} />
        <Waiting text={g(c.lang, 'waitingFor', { name: c.partnerName })} />
      </div>
    )
  }
  return (
    <div className="play">
      <div className="kicker">{g(c.lang, 'l3Name')}</div>
      <p className="tc muted" style={{ margin: 0 }}>{g(c.lang, 'rankHelp')}</p>
      {left.length > 0 && (
        <div className="pool">
          {left.map((t) => (
            <button key={t.id} onClick={() => setOrder([...order, t.id])}>{t.emoji} {t.name[c.lang]}</button>
          ))}
        </div>
      )}
      <ol className="rank-list">
        {order.map((id, i) => {
          const t = topicById(id)
          return (
            <li key={id} className="rank-item">
              <span className="pos">{i + 1}</span>
              <span className="em">{t.emoji}</span>
              <span className="name">{t.name[c.lang]}</span>
              <span className="arrows">
                <button aria-label="up" disabled={i === 0} onClick={() => move(i, -1)}>▲</button>
                <button aria-label="down" disabled={i === order.length - 1} onClick={() => move(i, 1)}>▼</button>
                <button aria-label="remove" onClick={() => setOrder(order.filter((x) => x !== id))}>✕</button>
              </span>
            </li>
          )
        })}
      </ol>
      <div className="row" style={{ justifyContent: 'center' }}>
        {order.length > 0 && <button className="btn ghost" onClick={() => setOrder([])}>{g(c.lang, 'reset')}</button>}
        <button className="btn big" disabled={c.busy || order.length !== TOPICS.length} onClick={() => c.submit({ order })}>{g(c.lang, 'rankDone')}</button>
      </div>
    </div>
  )
}

function RankList({ lang, order, title, highlight }: { lang: Lang; order: TopicId[]; title: string; highlight?: TopicId }) {
  return (
    <div className="stack" style={{ gap: 8 }}>
      <div className="muted small tc">{title}</div>
      <ol className="rank-list">
        {order.map((id, i) => {
          const t = topicById(id)
          return (
            <li key={id} className={`rank-item ${id === highlight ? 'dragging' : ''}`}>
              <span className="pos">{i + 1}</span>
              <span className="em">{t.emoji}</span>
              <span className="name">{t.name[lang]}</span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

export function currentTopic(c: Ctx): TopicId {
  const { a, b } = rankings(c.room, c.answers)
  return a && b ? sharedTopic(a, b) : 'love'
}

export function L3Result({ c }: { c: Ctx }) {
  const { a, b } = rankings(c.room, c.answers)
  if (!a || !b) return null
  const topic = topicById(sharedTopic(a, b))
  const mineOrder = c.me === c.room.host_id ? a : b
  const theirOrder = c.me === c.room.host_id ? b : a
  return (
    <div className="play">
      <Meter value={rankCompat(a, b)} label={g(c.lang, 'l3ResultLbl')} />
      <div className="panel stack tc">
        <div className="muted">{g(c.lang, 'firstShared')}</div>
        <div className="big-emoji">{topic.emoji}</div>
        <div className="verdict">{topic.name[c.lang]}</div>
        <div className="muted">{g(c.lang, 'miniStart')}</div>
      </div>
      <div className="two">
        <RankList lang={c.lang} order={mineOrder} title={g(c.lang, 'yourRanking')} highlight={topic.id} />
        <RankList lang={c.lang} order={theirOrder} title={g(c.lang, 'rankingOf', { name: c.partnerName })} highlight={topic.id} />
      </div>
      <ReadyOrWait c={c} label={g(c.lang, 'continue')} />
    </div>
  )
}

export function L3Mini({ c }: { c: Ctx }) {
  const topic = currentTopic(c)
  const item = miniById(c.room.plan.mini[topic][c.step.i])
  const order = optionOrder(c.room.id, item.id, item.options[c.lang].length)
  const [choice, setChoice] = useState<number | undefined>()
  const [follow, setFollow] = useState<number | undefined>()
  const done = !!c.mine
  const ch = c.mine?.choice ?? choice
  const fo = c.mine?.follow ?? follow
  const canSend = ch !== undefined && (!item.follow || fo !== undefined)
  return (
    <div className="play">
      <Dots i={c.step.i} />
      <div className="kicker">{topicById(topic).emoji} {topicById(topic).name[c.lang]}</div>
      <QuestionBox emoji={item.emoji}>{item.q[c.lang]}</QuestionBox>
      <div className="options">
        {order.map((oi, k) => (
          <Choice key={oi} index={k} label={item.options[c.lang][oi]} selected={ch === oi} disabled={done} onClick={() => setChoice(oi)} />
        ))}
      </div>
      {item.follow && ch !== undefined && (
        <>
          <div className="tc" style={{ fontWeight: 800 }}>{item.follow.q[c.lang]}</div>
          <div className="options">
            {item.follow.options[c.lang].map((o, i) => (
              <Choice key={i} index={i} label={o} selected={fo === i} disabled={done} onClick={() => setFollow(i)} />
            ))}
          </div>
        </>
      )}
      {done ? <Waiting text={g(c.lang, 'waitingFor', { name: c.partnerName })} /> : (
        <div className="tc"><button className="btn big" disabled={c.busy || !canSend} onClick={() => c.submit({ choice: ch, follow: fo })}>{g(c.lang, 'send')}</button></div>
      )}
    </div>
  )
}

export function L3MiniReveal({ c }: { c: Ctx }) {
  const topic = currentTopic(c)
  const item = miniById(c.room.plan.mini[topic][c.step.i])
  const order = optionOrder(c.room.id, item.id, item.options[c.lang].length)
  const x = answerOf(c.answers, c.me, `l3_mini_${c.step.i}`) ?? {}
  const y = answerOf(c.answers, c.partnerId, `l3_mini_${c.step.i}`) ?? {}
  const quiz = item.answer !== undefined
  const together = quiz ? x.choice === item.answer && y.choice === item.answer : x.choice === y.choice
  const followYes = item.follow && x.follow === 0 && y.follow === 0
  return (
    <div className="play">
      <Dots i={c.step.i} />
      <QuestionBox emoji={item.emoji}>{item.q[c.lang]}</QuestionBox>
      {quiz && (
        <div className="stack" style={{ gap: 6 }}>
          <span className="muted small tc">{g(c.lang, 'correctIs')}</span>
          <Choice index={order.indexOf(item.answer!)} label={item.options[c.lang][item.answer!]} state="right" disabled />
        </div>
      )}
      <div className="two">
        {[{ uid: c.me, a: x }, { uid: c.partnerId, a: y }].map(({ uid, a }) => (
          <div key={uid} className="answer-card stack" style={{ gap: 6 }}>
            <div className="who">{nameFor(c, uid)}</div>
            <p>{item.options[c.lang][a.choice]} {quiz ? (a.choice === item.answer ? '✅' : '❌') : ''}</p>
            {item.follow && <p className="muted small">{item.follow.q[c.lang]} {item.follow.options[c.lang][a.follow]}</p>}
          </div>
        ))}
      </div>
      <div className="verdict">
        {together ? g(c.lang, quiz ? 'bothRight' : 'agreed')
          : quiz && x.choice === y.choice ? g(c.lang, 'sameWrong')
          : quiz && (x.choice === item.answer || y.choice === item.answer) ? g(c.lang, 'oneRight')
          : g(c.lang, 'differ')}
      </div>
      {followYes && <div className="tc"><span className="badge yes">{g(c.lang, topic === 'food' ? 'dinnerOn' : 'tripOn')}</span></div>}
      <ReadyOrWait c={c} label={g(c.lang, 'next')} />
    </div>
  )
}

// ---------------------------------------------------------------- final

function bonds(c: Ctx, s: Scores): string[] {
  const out: string[] = []
  const L = c.lang
  if (s.sharedTop.length) {
    const topics = s.sharedTop.map((id) => `${topicById(id).emoji} ${topicById(id).name[L]}`).join(L === 'ar' ? ' و' : ' & ')
    out.push(g(L, 'bondTop', { topics }))
  }
  for (let i = 0; i < PER_LEVEL; i++) {
    for (const guesser of [c.me, c.partnerId]) {
      if (!guessedRight(c.room, c.answers, guesser, i)) continue
      const owner = guesser === c.me ? c.partnerId : c.me
      const q = selfQuestionFor(c.room, owner, i)
      out.push(g(L, 'bondKnow', { a: nameFor(c, guesser), b: nameFor(c, owner), q: fill(q.guess[L], { name: nameFor(c, owner) }) }))
    }
  }
  for (let i = 0; i < PER_LEVEL; i++) {
    const r1 = answerOf(c.answers, c.me, `l1_rate_${i}`)?.rating ?? 0
    const r2 = answerOf(c.answers, c.partnerId, `l1_rate_${i}`)?.rating ?? 0
    if (r1 >= 80 && r2 >= 80) out.push(g(L, 'bondL1', { q: generalById(c.room.plan.l1[i]).text[L] }))
  }
  if (s.miniTotal) out.push(g(L, 'bondMini', { n: s.miniAgree, m: s.miniTotal, topic: `${topicById(s.topic).emoji} ${topicById(s.topic).name[L]}` }))
  return out.slice(0, 8)
}

export function Final({ c }: { c: Ctx }) {
  const s = c.room.scores ?? computeScores(c.room, c.answers)
  const L = c.lang
  return (
    <div className="play">
      <Confetti />
      <div className="kicker">{c.meName} ❤️ {c.partnerName}</div>
      <Meter value={s.total} />
      <div className="verdict">{verdict(s.total, L)}</div>
      <div className="score-row">
        <div className="score-box"><b>{s.l1}%</b><span>{g(L, 'l1Name')}</span></div>
        <div className="score-box"><b>{s.l2}%</b><span>{g(L, 'l2Name')}</span></div>
        <div className="score-box"><b>{s.l3}%</b><span>{g(L, 'l3Name')}</span></div>
      </div>
      <section className="panel stack">
        <h3>💞 {g(L, 'whatBonds')}</h3>
        <ul className="bond-list">
          {bonds(c, s).map((b, i) => <li key={i}>{b}</li>)}
        </ul>
        <p style={{ margin: 0, lineHeight: 1.9, fontWeight: 600 }}>{g(L, 'bondClose')}</p>
      </section>
      <div className="row wrap" style={{ justifyContent: 'center' }}>
        <button className="btn big" onClick={c.playAgain}>{g(L, 'playAgain')}</button>
        <button className="btn white" onClick={c.goHistory}>{g(L, 'seeHistory')}</button>
        <button className="btn ghost" onClick={c.goHome}>{g(L, 'home')}</button>
      </div>
    </div>
  )
}

