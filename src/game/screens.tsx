import { useState } from 'react'
import { adviceById } from '../content/advice'
import { useIdle } from './useIdle'
import { LoveCard } from '../components/LoveCard'
import type { CardData } from './loveCard'

import type { Lang, PersonalQ, TopicId } from '../content/types'
import { topicById } from '../content/topics'
import { Choice, Confetti, Meter, QuestionBox, Waiting } from '../components/ui'
import {
  MAX_PICKS, PER_LEVEL, answerOf, choicesOf, togglePick, computeScores, guessScore, level1Score, level2Score, questionScore,
  miniById, optionOrder, rankCompat, rankings, selfQuestionFor, sharedTopic, verdict,
  type Answer, type Room, type Scores, type Step,
} from './engine'
import { fill, type GKey } from './strings'
import { gtext, type Gender } from '../lib/gender'

/** No typing for this long and the suggestion shows itself. */
export const IDLE_MS = 30000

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
  meG: Gender | null
  /** The couple's love card, once their games are loaded (final screen only). */
  card?: CardData | null
  partnerG: Gender | null
  /** Game string with the reader's and partner's gender applied. */
  t: (key: GKey, vars?: Record<string, string | number>, who?: string) => string
}

const nameFor = (c: Ctx, uid: string) => (uid === c.me ? c.meName : c.partnerName)
/** Content text with gender applied: [m|f] is me, <m|f> is `about` (the partner by default). */
const gx = (c: Ctx, s: string, about = c.partnerId) => gtext(s, c.meG, about === c.me ? c.meG : c.partnerG)

/** Shows the action button until I've acted, then "waiting for partner". */
function ReadyOrWait({ c, label, value = { ok: true }, disabled }: { c: Ctx; label: string; value?: any; disabled?: boolean }) {
  if (c.mine) return <Waiting text={c.t('waitingFor', { name: c.partnerName })} />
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
        <p className="muted" style={{ maxWidth: 560, margin: '0 auto', lineHeight: 1.8 }}>{c.t('welcomeBody')}</p>
      </div>
      <ReadyOrWait c={c} label={c.t('ready')} />
    </div>
  )
}

export function Intro({ c, n }: { c: Ctx; n: 1 | 2 | 3 }) {
  const name = c.t(n === 1 ? 'l1Name' : n === 2 ? 'l2Name' : 'l3Name')
  const body = c.t(n === 1 ? 'l1Intro' : n === 2 ? 'l2Intro' : 'l3Intro')
  return (
    <div className="play">
      <div className="kicker">{c.t('level')} {n}</div>
      <QuestionBox emoji={n === 1 ? '💬' : n === 2 ? '🔍' : '🤝'}>{name}</QuestionBox>
      <p className="tc" style={{ maxWidth: 600, margin: '0 auto', lineHeight: 1.9 }}>{body}</p>
      <ReadyOrWait c={c} label={c.t('ready')} />
    </div>
  )
}

// ---------------------------------------------------------------- level 1

function MyTurnOrWait({ c, children }: { c: Ctx; children: React.ReactNode }) {
  return c.mine ? <Waiting text={c.t('waitingFor', { name: c.partnerName })} /> : <>{children}</>
}

export function L1Ask({ c }: { c: Ctx }) {
  const mineList = c.me === c.room.host_id ? c.room.plan.l1Suggest.host : c.room.plan.l1Suggest.guest
  // The partner is the one who will read and answer, so they fill the [m|f] slot.
  const sugText = (k: number) => {
    const q = adviceById(mineList[k % mineList.length])
    return q ? gtext(q.text[c.lang], c.partnerG, c.meG) : ''
  }
  const [text, setText] = useState('')
  const [sid, setSid] = useState<string | undefined>()
  const [k, setK] = useState(c.step.i)
  const [idle, poke] = useIdle(IDLE_MS, [c.step.key])
  const useSuggestion = () => {
    setText(sugText(k))
    setSid(mineList[k % mineList.length])
    setK(k + 1)
    poke()
  }
  return (
    <div className="play">
      <Dots i={c.step.i} />
      <QuestionBox emoji="💬">{c.t('askTitle', { name: c.partnerName })}</QuestionBox>
      {c.mine ? (
        <div className="stack">
          <div className="answer-card"><div className="who">{c.t('yourQuestion')}</div><p>{c.mine.text}</p></div>
          <Waiting text={c.t('waitingFor', { name: c.partnerName })} />
        </div>
      ) : (
        <div className="stack">
          <textarea
            className="input" placeholder={c.t('askPlaceholder')} value={text} maxLength={300}
            onChange={(e) => { setText(e.target.value); if (!e.target.value.trim()) setSid(undefined); poke() }}
          />
          {idle && !text.trim() && (
            <div className="answer-card hint" data-testid="idle-suggestion">
              <div className="who">{c.t('idleHint')}</div>
              <p>{sugText(k)}</p>
              <div><button className="btn sm" onClick={useSuggestion}>{c.t('useIt')}</button></div>
            </div>
          )}
          <div className="row" style={{ justifyContent: 'center' }}>
            <button className="btn ghost" type="button" onClick={useSuggestion}>{c.t('suggest')}</button>
            <button className="btn big" disabled={c.busy || !text.trim()} onClick={() => c.submit(sid ? { text: text.trim(), sid } : { text: text.trim() })}>{c.t('send')}</button>
          </div>
        </div>
      )}
    </div>
  )
}

export function L1Advise({ c }: { c: Ctx }) {
  const question = answerOf(c.answers, c.partnerId, `l1_ask_${c.step.i}`)?.text ?? ''
  const [text, setText] = useState('')
  return (
    <div className="play">
      <Dots i={c.step.i} />
      <div className="kicker">{c.t('asksYou', { name: c.partnerName })}</div>
      <QuestionBox emoji="🤔">{question}</QuestionBox>
      {c.mine ? (
        <div className="stack">
          <div className="answer-card"><div className="who">{c.t('yourAdvice')}</div><p>{c.mine.text}</p></div>
          <Waiting text={c.t('waitingFor', { name: c.partnerName })} />
        </div>
      ) : (
        <div className="stack">
          <textarea className="input" placeholder={c.t('advicePlaceholder')} value={text} maxLength={400} onChange={(e) => setText(e.target.value)} />
          <div className="tc">
            <button className="btn big" disabled={c.busy || !text.trim()} onClick={() => c.submit({ text: text.trim() })}>{c.t('send')}</button>
          </div>
        </div>
      )}
    </div>
  )
}

const rateEmoji = (v: number) => (v >= 90 ? '😍' : v >= 70 ? '🥰' : v >= 50 ? '🙂' : v >= 30 ? '🤔' : '😅')

export function L1Rate({ c }: { c: Ctx }) {
  const i = c.step.i
  const myQ = answerOf(c.answers, c.me, `l1_ask_${i}`)?.text
  const theirAdvice = answerOf(c.answers, c.partnerId, `l1_advise_${i}`)?.text
  const theirQ = answerOf(c.answers, c.partnerId, `l1_ask_${i}`)?.text
  const myAdvice = answerOf(c.answers, c.me, `l1_advise_${i}`)?.text
  const [v, setV] = useState(75)
  return (
    <div className="play">
      <Dots i={i} />
      <div className="two">
        <div className="answer-card">
          <div className="who">{c.t('yourQuestion')}</div><p>{myQ}</p>
          <div className="who">{c.t('adviceOf', { name: c.partnerName })}</div><p><b>{theirAdvice}</b></p>
        </div>
        <div className="answer-card">
          <div className="who">{c.t('questionOf', { name: c.partnerName })}</div><p>{theirQ}</p>
          <div className="who">{c.t('yourAdvice')}</div><p>{myAdvice}</p>
        </div>
      </div>
      <MyTurnOrWait c={c}>
        <div className="panel rate">
          <div className="tc">{c.t('rateIt', { name: c.partnerName })}</div>
          <div className="val">{rateEmoji(v)} {v}%</div>
          <input type="range" min={0} max={100} step={5} value={v} onChange={(e) => setV(+e.target.value)} aria-label="rating" />
          <div className="tc">
            <button className="btn big" disabled={c.busy} onClick={() => c.submit({ rating: v })}>{c.t('send')}</button>
          </div>
        </div>
      </MyTurnOrWait>
    </div>
  )
}

export function L1Result({ c }: { c: Ctx }) {
  return (
    <div className="play">
      <div className="kicker">{c.t('levelDone', { level: c.t('l1Name') })}</div>
      <Meter value={level1Score(c.room, c.answers)} label={c.t('l1ResultLbl')} />
      <ReadyOrWait c={c} label={c.t('continue')} />
    </div>
  )
}

// ---------------------------------------------------------------- level 2

function OptionGrid({ opts, picked, onPick, disabled, states }: {
  opts: string[]; picked: number[]; onPick?: (i: number) => void; disabled?: boolean; states?: (i: number) => 'right' | 'dim' | undefined
}) {
  const cls = opts.length === 12 ? 'options months' : opts.length > 6 ? 'options many' : 'options'
  return (
    <div className={cls}>
      {opts.map((o, i) => (
        <Choice key={i} index={i} label={o} selected={picked.includes(i)} state={states?.(i)} disabled={disabled} onClick={() => onPick?.(i)} />
      ))}
    </div>
  )
}

function PickQuestion({ c, q, title, kicker }: { c: Ctx; q: PersonalQ; title: string; kicker: string }) {
  const [picks, setPicks] = useState<number[]>([])
  const shown = c.mine ? choicesOf(c.mine) : picks
  const ok = picks.length >= 1 && picks.length <= (q.multi ? MAX_PICKS : 1)
  return (
    <div className="play">
      <Dots i={c.step.i} />
      <div className="kicker">{kicker}</div>
      <QuestionBox>{title}</QuestionBox>
      {q.multi && !c.mine && <div className="tc muted small">{c.t('upTo3')} ({picks.length}/{MAX_PICKS})</div>}
      <OptionGrid opts={q.options[c.lang]} picked={shown} disabled={!!c.mine} onPick={(i) => setPicks((p) => togglePick(p, i, !!q.multi))} />
      {c.mine ? <Waiting text={c.t('waitingFor', { name: c.partnerName })} /> : (
        <div className="tc"><button className="btn big" disabled={c.busy || !ok} onClick={() => c.submit({ choices: picks })}>{c.t('send')}</button></div>
      )}
    </div>
  )
}

export function L2Self({ c }: { c: Ctx }) {
  const q = selfQuestionFor(c.room, c.me, c.step.i)
  return <PickQuestion c={c} q={q} title={gx(c, q.self[c.lang])} kicker={c.t('aboutYou')} />
}

export function L2Guess({ c }: { c: Ctx }) {
  const q = selfQuestionFor(c.room, c.partnerId, c.step.i)
  return <PickQuestion c={c} q={q} title={gx(c, fill(q.guess[c.lang], { name: c.partnerName }))} kicker={c.t('guessFor', { name: c.partnerName })} />
}

function RevealOne({ c, owner }: { c: Ctx; owner: string }) {
  const guesser = owner === c.me ? c.partnerId : c.me
  const q = selfQuestionFor(c.room, owner, c.step.i)
  const opts = q.options[c.lang]
  const truth = choicesOf(answerOf(c.answers, owner, `l2_self_${c.step.i}`))
  const guess = choicesOf(answerOf(c.answers, guesser, `l2_guess_${c.step.i}`))
  const score = questionScore(truth, guess)
  const badge = score === 1 ? c.t('right') : score > 0 ? c.t('partly', { p: Math.round(score * 100) }) : c.t('wrong')
  return (
    <div className="panel stack">
      <div className="tc" style={{ fontWeight: 800 }}>{gx(c, fill(q.guess[c.lang], { name: nameFor(c, owner) }), owner)}</div>
      <div className="two">
        <div className="stack" style={{ gap: 6 }}>
          <span className="muted small">{c.t('chose', { name: nameFor(c, owner) }, owner)}</span>
          {truth.map((x) => <Choice key={x} index={x} label={opts[x]} state="right" disabled />)}
        </div>
        <div className="stack" style={{ gap: 6 }}>
          <span className="muted small">{c.t('guessed', { name: nameFor(c, guesser) }, guesser)}</span>
          {guess.map((x) => {
            const hit = truth.includes(x)
            return <Choice key={x} index={x} label={<>{opts[x]} {hit ? '✅' : '❌'}</>} selected={!hit} state={hit ? 'right' : undefined} disabled />
          })}
        </div>
      </div>
      <div className="tc"><span className={`badge ${score === 1 ? 'yes' : score > 0 ? 'half' : 'no'}`}>{badge}</span></div>
    </div>
  )
}

export function L2Reveal({ c }: { c: Ctx }) {
  return (
    <div className="play">
      <Dots i={c.step.i} />
      <RevealOne c={c} owner={c.partnerId} />
      <RevealOne c={c} owner={c.me} />
      <ReadyOrWait c={c} label={c.t('next')} />
    </div>
  )
}

export function L2Result({ c }: { c: Ctx }) {
  const v = level2Score(c.room, c.answers)
  return (
    <div className="play">
      <div className="kicker">{c.t('levelDone', { level: c.t('l2Name') })}</div>
      <Meter value={v} label={c.t('l2ResultLbl')} />
      <p className="tc muted">{c.t('l2Correct', { n: Math.round(v / 10) })}</p>
      <ReadyOrWait c={c} label={c.t('continue')} />
    </div>
  )
}

// ---------------------------------------------------------------- level 3

export function L3Rank({ c }: { c: Ctx }) {
  const [order, setOrder] = useState<TopicId[]>([])
  const left = c.room.plan.topics.filter((id) => !order.includes(id)).map(topicById)
  const move = (i: number, d: -1 | 1) => {
    const o = order.slice()
    ;[o[i], o[i + d]] = [o[i + d], o[i]]
    setOrder(o)
  }
  if (c.mine) {
    return (
      <div className="play">
        <RankList lang={c.lang} order={c.mine.order} title={c.t('yourRanking')} />
        <Waiting text={c.t('waitingFor', { name: c.partnerName })} />
      </div>
    )
  }
  return (
    <div className="play">
      <div className="kicker">{c.t('l3Name')}</div>
      <p className="tc muted" style={{ margin: 0 }}>{c.t('rankHelp')}</p>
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
        {order.length > 0 && <button className="btn ghost" onClick={() => setOrder([])}>{c.t('reset')}</button>}
        <button className="btn big" disabled={c.busy || order.length !== c.room.plan.topics.length} onClick={() => c.submit({ order })}>{c.t('rankDone')}</button>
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
  return a && b ? sharedTopic(a, b) : c.room.plan.topics[0]
}

export function L3Result({ c }: { c: Ctx }) {
  const { a, b } = rankings(c.room, c.answers)
  if (!a || !b) return null
  const topic = topicById(sharedTopic(a, b))
  const mineOrder = c.me === c.room.host_id ? a : b
  const theirOrder = c.me === c.room.host_id ? b : a
  return (
    <div className="play">
      <Meter value={rankCompat(a, b)} label={c.t('l3ResultLbl')} />
      <div className="panel stack tc">
        <div className="muted">{c.t('firstShared')}</div>
        <div className="big-emoji">{topic.emoji}</div>
        <div className="verdict">{topic.name[c.lang]}</div>
        <div className="muted">{c.t('miniStart')}</div>
      </div>
      <div className="two">
        <RankList lang={c.lang} order={mineOrder} title={c.t('yourRanking')} highlight={topic.id} />
        <RankList lang={c.lang} order={theirOrder} title={c.t('rankingOf', { name: c.partnerName })} highlight={topic.id} />
      </div>
      <ReadyOrWait c={c} label={c.t('continue')} />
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
      <QuestionBox emoji={item.emoji}>{gx(c, item.q[c.lang])}</QuestionBox>
      <div className="options">
        {order.map((oi, k) => (
          <Choice key={oi} index={k} label={item.options[c.lang][oi]} selected={ch === oi} disabled={done} onClick={() => setChoice(oi)} />
        ))}
      </div>
      {item.follow && ch !== undefined && (
        <>
          <div className="tc" style={{ fontWeight: 800 }}>{gx(c, item.follow.q[c.lang])}</div>
          <div className="options">
            {item.follow.options[c.lang].map((o, i) => (
              <Choice key={i} index={i} label={o} selected={fo === i} disabled={done} onClick={() => setFollow(i)} />
            ))}
          </div>
        </>
      )}
      {done ? <Waiting text={c.t('waitingFor', { name: c.partnerName })} /> : (
        <div className="tc"><button className="btn big" disabled={c.busy || !canSend} onClick={() => c.submit({ choice: ch, follow: fo })}>{c.t('send')}</button></div>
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
      <QuestionBox emoji={item.emoji}>{gx(c, item.q[c.lang])}</QuestionBox>
      {quiz && (
        <div className="stack" style={{ gap: 6 }}>
          <span className="muted small tc">{c.t('correctIs')}</span>
          <Choice index={order.indexOf(item.answer!)} label={item.options[c.lang][item.answer!]} state="right" disabled />
        </div>
      )}
      <div className="two">
        {[{ uid: c.me, a: x }, { uid: c.partnerId, a: y }].map(({ uid, a }) => (
          <div key={uid} className="answer-card stack" style={{ gap: 6 }}>
            <div className="who">{nameFor(c, uid)}</div>
            <p>{item.options[c.lang][a.choice]} {quiz ? (a.choice === item.answer ? '✅' : '❌') : ''}</p>
            {item.follow && <p className="muted small">{gx(c, item.follow.q[c.lang])} {item.follow.options[c.lang][a.follow]}</p>}
          </div>
        ))}
      </div>
      <div className="verdict">
        {together ? c.t(quiz ? 'bothRight' : 'agreed')
          : quiz && x.choice === y.choice ? c.t('sameWrong')
          : quiz && (x.choice === item.answer || y.choice === item.answer) ? c.t('oneRight')
          : c.t('differ')}
      </div>
      {followYes && <div className="tc"><span className="badge yes">{c.t(topic === 'food' ? 'dinnerOn' : 'tripOn')}</span></div>}
      <ReadyOrWait c={c} label={c.t('next')} />
    </div>
  )
}

// ---------------------------------------------------------------- final

function bonds(c: Ctx, s: Scores): string[] {
  const out: string[] = []
  const L = c.lang
  if (s.sharedTop.length) {
    const topics = s.sharedTop.map((id) => `${topicById(id).emoji} ${topicById(id).name[L]}`).join(L === 'ar' ? ' و' : ' & ')
    out.push(c.t('bondTop', { topics }))
  }
  for (let i = 0; i < PER_LEVEL; i++) {
    for (const guesser of [c.me, c.partnerId]) {
      if (guessScore(c.room, c.answers, guesser, i) < 0.5) continue
      const owner = guesser === c.me ? c.partnerId : c.me
      const q = selfQuestionFor(c.room, owner, i)
      out.push(c.t('bondKnow', { a: nameFor(c, guesser), b: nameFor(c, owner), q: gx(c, fill(q.guess[L], { name: nameFor(c, owner) }), owner) }, guesser))
    }
  }
  for (let i = 0; i < PER_LEVEL; i++) {
    // a rating is given by the asker to the advice they received
    for (const asker of [c.me, c.partnerId]) {
      const r = answerOf(c.answers, asker, `l1_rate_${i}`)?.rating ?? 0
      const q = answerOf(c.answers, asker, `l1_ask_${i}`)?.text
      const adviser = asker === c.me ? c.partnerId : c.me
      if (r >= 90 && q) out.push(c.t('bondL1', { name: nameFor(c, adviser), other: nameFor(c, asker), q }, adviser))
    }
  }
  if (s.miniTotal) out.push(c.t('bondMini', { n: s.miniAgree, m: s.miniTotal, topic: `${topicById(s.topic).emoji} ${topicById(s.topic).name[L]}` }))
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
        <div className="score-box"><b>{s.l1}%</b><span>{c.t('l1Name')}</span></div>
        <div className="score-box"><b>{s.l2}%</b><span>{c.t('l2Name')}</span></div>
        <div className="score-box"><b>{s.l3}%</b><span>{c.t('l3Name')}</span></div>
      </div>
      <section className="panel stack">
        <h3>💞 {c.t('whatBonds')}</h3>
        <ul className="bond-list">
          {bonds(c, s).map((b, i) => <li key={i}>{b}</li>)}
        </ul>
        <p style={{ margin: 0, lineHeight: 1.9, fontWeight: 600 }}>{c.t('bondClose')}</p>
      </section>
      {c.card && <LoveCard data={c.card} />}
      <div className="row wrap" style={{ justifyContent: 'center' }}>
        <button className="btn big" onClick={c.playAgain}>{c.t('playAgain')}</button>
        <button className="btn white" onClick={c.goHistory}>{c.t('seeHistory')}</button>
        <button className="btn ghost" onClick={c.goHome}>{c.t('home')}</button>
      </div>
    </div>
  )
}

