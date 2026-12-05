import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { supabase, nameOf, type Profile, PROFILE_COLS } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import { applyDir, useUiLang } from '../lib/i18n'
import { Brand, Stage, Toast, Waiting } from '../components/ui'
import {
  FINAL_STEP, STEPS, answerOf, computeScores, usedIdsForGame,
  type Answer, type Room,
} from '../game/engine'
import { createRoom, uploadBackground } from '../game/actions'
import { g } from '../game/strings'
import { gtext } from '../lib/gender'
import * as S from '../game/screens'
import { cardDataFrom } from '../components/LoveCard'
import type { CardData } from '../game/loveCard'

export default function RoomPage() {
  const { id = '' } = useParams()
  const { profile } = useAuth()
  const uiLang = useUiLang()
  const nav = useNavigate()
  const [room, setRoom] = useState<Room | null>(null)
  const [answers, setAnswers] = useState<Answer[]>([])
  const [people, setPeople] = useState<Record<string, Profile>>({})
  const [online, setOnline] = useState<Set<string>>(new Set())
  const [missing, setMissing] = useState(false)
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [card, setCard] = useState<CardData | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const loadRoom = useCallback(async () => {
    const { data } = await supabase.from('rooms').select('*').eq('id', id).maybeSingle()
    if (!data) return setMissing(true)
    setRoom(data as Room)
  }, [id])

  const loadAnswers = useCallback(async () => {
    const { data } = await supabase.from('room_answers').select('*').eq('room_id', id)
    setAnswers((data ?? []) as Answer[])
  }, [id])

  // initial load + realtime + a slow poll as a safety net
  useEffect(() => {
    if (!profile) return
    loadRoom()
    loadAnswers()
    const ch = supabase.channel(`room:${id}`, { config: { presence: { key: profile.id } } })
    ch.on('postgres_changes', { event: '*', schema: 'public', table: 'rooms', filter: `id=eq.${id}` }, (p) => {
      if (p.new && 'id' in p.new) setRoom(p.new as Room)
    })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'room_answers', filter: `room_id=eq.${id}` }, () => loadAnswers())
      .on('presence', { event: 'sync' }, () => setOnline(new Set(Object.keys(ch.presenceState()))))
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') ch.track({ at: Date.now() })
      })
    const poll = setInterval(() => { loadRoom(); loadAnswers() }, 5000)
    return () => {
      supabase.removeChannel(ch)
      clearInterval(poll)
    }
  }, [id, profile, loadRoom, loadAnswers])

  // player names
  useEffect(() => {
    if (!room) return
    supabase.from('profiles').select(PROFILE_COLS).in('id', [room.host_id, room.guest_id])
      .then(({ data }) => setPeople(Object.fromEntries((data ?? []).map((p) => [p.id, p]))))
  }, [room?.host_id, room?.guest_id])

  // the love card, once this game is finished and both names are known
  const finished = room?.status === 'finished'
  useEffect(() => {
    if (!finished || !room || !profile) return
    const partnerId = room.host_id === profile.id ? room.guest_id : room.host_id
    const partner = people[partnerId]
    if (!partner) return
    supabase.from('rooms').select('*').eq('status', 'finished').eq('user_low', room.user_low).eq('user_high', room.user_high)
      .order('finished_at', { ascending: true }).limit(500)
      .then(({ data }) => setCard(cardDataFrom(
        room.lang,
        { id: profile.id, name: nameOf(profile), username: profile.username },
        { id: partner.id, name: nameOf(partner), username: partner.username },
        (data ?? []) as Room[],
      )))
  }, [finished, room?.id, room?.lang, profile, people])

  // the room's language drives direction while inside it
  useEffect(() => {
    if (room) applyDir(room.lang)
    return () => applyDir(uiLang)
  }, [room?.lang, uiLang])

  // advance when both players have acted on the current step
  useEffect(() => {
    if (!room || room.status !== 'active' || room.step >= FINAL_STEP) return
    const key = STEPS[room.step].key
    const both = answerOf(answers, room.host_id, key) !== undefined && answerOf(answers, room.guest_id, key) !== undefined
    if (!both) return
    const next = room.step + 1
    const patch: Partial<Room> = { step: next }
    if (next === FINAL_STEP) {
      const scores = computeScores(room, answers)
      Object.assign(patch, { status: 'finished', scores, finished_at: new Date().toISOString() })
      supabase.from('used_questions').upsert(
        usedIdsForGame(room, scores.topic, answers).map((qid) => ({ user_low: room.user_low, user_high: room.user_high, qid })),
        { onConflict: 'user_low,user_high,qid', ignoreDuplicates: true },
      ).then(() => {})
    }
    // Only one client wins: the update matches only while the step is unchanged.
    supabase.from('rooms').update(patch).eq('id', room.id).eq('step', room.step).select().maybeSingle()
      .then(({ data }) => { if (data) setRoom(data as Room) })
  }, [room, answers])

  if (!profile) return null
  const lang = room?.lang ?? uiLang

  if (missing || (room && (room.status === 'declined' || room.status === 'cancelled'))) {
    return (
      <>
        <Stage />
        <div className="center">
          <div className="panel stack tc">
            <p>{missing ? g(lang, 'notFound') : g(lang, 'declined')}</p>
            <button className="btn" onClick={() => nav('/')}>{g(lang, 'home')}</button>
          </div>
        </div>
      </>
    )
  }
  if (!room) return <Stage />

  const me = profile.id
  const partnerId = me === room.host_id ? room.guest_id : room.host_id
  const meName = nameOf(people[me] ?? profile)
  const partnerName = nameOf(people[partnerId])
  const step = STEPS[Math.min(room.step, FINAL_STEP)]
  const genderOf = (uid: string) => (uid === me ? profile.gender : people[uid]?.gender) ?? null
  const t: S.Ctx['t'] = (key, vars, who = partnerId) => gtext(g(lang, key, vars), genderOf(me), genderOf(who))

  async function submit(value: any) {
    if (!room) return
    setBusy(true)
    const row = { room_id: room.id, user_id: me, step_key: step.key, value }
    setAnswers((a) => [...a.filter((x) => !(x.user_id === me && x.step_key === step.key)), row])
    const { error } = await supabase.from('room_answers').upsert(row)
    if (error) setToast(error.message)
    setBusy(false)
    loadAnswers()
  }

  async function onBackground(file?: File) {
    if (!file || !room) return
    setToast(g(lang, 'uploading'))
    try {
      const url = await uploadBackground(room.id, file)
      setRoom({ ...room, background_url: url })
      setToast(null)
    } catch (e: any) {
      setToast(e.message ?? String(e))
      setTimeout(() => setToast(null), 3000)
    }
  }

  const ctx: S.Ctx = {
    room, answers, me, partnerId, meName, partnerName, lang, step, busy, submit, t,
    meG: genderOf(me), partnerG: genderOf(partnerId), card,
    mine: answerOf(answers, me, step.key),
    theirs: answerOf(answers, partnerId, step.key),
    playAgain: async () => nav(`/room/${await createRoom(me, partnerId, room.lang)}`),
    goHistory: () => nav(`/history?with=${partnerId}`),
    goHome: () => nav('/'),
  }

  let body: React.ReactNode
  if (room.status === 'invited') {
    body = me === room.host_id ? (
      <div className="play tc stack">
        <div className="big-emoji">💌</div>
        <h2 style={{ lineHeight: 1.5 }}>{t('invitedWait', { name: partnerName })}</h2>
        <Waiting text={g(lang, 'waitingFor', { name: partnerName })} />
      </div>
    ) : (
      <div className="play tc stack">
        <div className="big-emoji">💌</div>
        <h2>{t('invitedYou', { name: partnerName })}</h2>
        <div><button className="btn big" onClick={() => supabase.from('rooms').update({ status: 'active' }).eq('id', room.id).then(loadRoom)}>{g(lang, 'accept')}</button></div>
      </div>
    )
  } else {
    const k = step.kind
    body =
      k === 'welcome' ? <S.Welcome c={ctx} />
      : k === 'l1_intro' ? <S.Intro c={ctx} n={1} />
      : k === 'l1_ask' ? <S.L1Ask key={step.key} c={ctx} />
      : k === 'l1_advise' ? <S.L1Advise key={step.key} c={ctx} />
      : k === 'l1_rate' ? <S.L1Rate key={step.key} c={ctx} />
      : k === 'l1_result' ? <S.L1Result c={ctx} />
      : k === 'l2_intro' ? <S.Intro c={ctx} n={2} />
      : k === 'l2_self' ? <S.L2Self key={step.key} c={ctx} />
      : k === 'l2_guess' ? <S.L2Guess key={step.key} c={ctx} />
      : k === 'l2_reveal' ? <S.L2Reveal key={step.key} c={ctx} />
      : k === 'l2_result' ? <S.L2Result c={ctx} />
      : k === 'l3_intro' ? <S.Intro c={ctx} n={3} />
      : k === 'l3_rank' ? <S.L3Rank c={ctx} />
      : k === 'l3_result' ? <S.L3Result c={ctx} />
      : k === 'l3_mini' ? <S.L3Mini key={step.key} c={ctx} />
      : k === 'l3_mini_reveal' ? <S.L3MiniReveal key={step.key} c={ctx} />
      : <S.Final c={ctx} />
  }

  const ladder = [
    { n: '1', label: g(lang, 'l1Name'), level: 1 },
    { n: '2', label: g(lang, 'l2Name'), level: 2 },
    { n: '3', label: g(lang, 'l3Name'), level: 3 },
    { n: '❤', label: g(lang, 'finalName'), level: 4 },
  ]

  return (
    <div dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <Stage photo={room.background_url} />
      <div className="topbar">
        <Brand />
        <div className="row wrap" style={{ justifyContent: 'flex-end' }}>
          <span className="players">
            <span className="chip"><i className={`dot ${online.has(me) ? 'on' : ''}`} />{meName}</span>
            <span className="chip"><i className={`dot ${online.has(partnerId) ? 'on' : ''}`} />{partnerName}</span>
          </span>
          <button className="btn ghost sm" onClick={() => fileRef.current?.click()}>🖼️ {g(lang, 'background')}</button>
          {room.background_url && (
            <button className="btn ghost sm" aria-label={g(lang, 'bgRemove')} title={g(lang, 'bgRemove')}
              onClick={() => supabase.from('rooms').update({ background_url: null }).eq('id', room.id).then(loadRoom)}>✕</button>
          )}
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { onBackground(e.target.files?.[0]); e.target.value = '' }} />
        </div>
      </div>
      <div className="page">
        <div className="room">
          <main data-step={room.status === "active" || room.status === "finished" ? step.key : room.status}>{body}</main>
          <aside className="panel" style={{ padding: 8 }}>
            <ol className="ladder">
              {ladder.map((l) => (
                <li key={l.n} className={step.level === l.level ? 'on' : step.level > l.level ? 'done' : ''}>
                  <span className="n">{l.n}</span>
                  <span>{l.label}</span>
                </li>
              ))}
            </ol>
          </aside>
        </div>
      </div>
      <Toast text={toast} />
    </div>
  )
}
