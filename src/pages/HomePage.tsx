import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase, nameOf, type Profile } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import { t, useUiLang, setUiLang } from '../lib/i18n'
import { Brand, Stage, Toast } from '../components/ui'
import type { Room } from '../game/engine'
import { createRoom } from '../game/actions'
import type { Lang } from '../content/types'

export function TopNav() {
  const lang = useUiLang()
  return (
    <div className="topbar">
      <Brand />
      <div className="row">
        <Link className="btn ghost sm" to="/history">{t(lang, 'history')}</Link>
        <button className="btn ghost sm" onClick={() => setUiLang(lang === 'ar' ? 'en' : 'ar')}>{lang === 'ar' ? 'EN' : 'ع'}</button>
        <button className="btn ghost sm" onClick={() => supabase.auth.signOut()}>{t(lang, 'logout')}</button>
      </div>
    </div>
  )
}

export default function HomePage() {
  const lang = useUiLang()
  const { profile } = useAuth()
  const nav = useNavigate()
  const [rooms, setRooms] = useState<Room[]>([])
  const [people, setPeople] = useState<Record<string, Profile>>({})
  const [partner, setPartner] = useState('')
  const [gameLang, setGameLang] = useState<Lang>(lang)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!profile) return
    const { data } = await supabase
      .from('rooms')
      .select('*')
      .in('status', ['invited', 'active'])
      .order('created_at', { ascending: false })
      .limit(20)
    const list = (data ?? []) as Room[]
    setRooms(list)
    const ids = [...new Set(list.flatMap((r) => [r.host_id, r.guest_id]))]
    if (ids.length) {
      const { data: ps } = await supabase.from('profiles').select('id, username, display_name').in('id', ids)
      setPeople(Object.fromEntries((ps ?? []).map((p) => [p.id, p])))
    }
  }, [profile])

  useEffect(() => {
    load()
    const ch = supabase
      .channel('home-rooms')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'rooms' }, () => load())
      .subscribe()
    const poll = setInterval(load, 8000)
    return () => {
      supabase.removeChannel(ch)
      clearInterval(poll)
    }
  }, [load])

  async function invite(e: FormEvent) {
    e.preventDefault()
    if (!profile) return
    setErr(null)
    setBusy(true)
    try {
      const uname = partner.trim().replace(/^@/, '')
      const { data: other } = await supabase.from('profiles').select('id, username, display_name').ilike('username', uname.replace(/[\\%_]/g, '\\$&')).maybeSingle()
      if (!other) throw new Error(t(lang, 'noSuchUser'))
      if (other.id === profile.id) throw new Error(t(lang, 'notYourself'))
      nav(`/room/${await createRoom(profile.id, other.id, gameLang)}`)
    } catch (e: any) {
      setErr(e.message ?? String(e))
    } finally {
      setBusy(false)
    }
  }

  async function setStatus(id: string, status: Room['status']) {
    await supabase.from('rooms').update({ status }).eq('id', id)
    if (status === 'active') nav(`/room/${id}`)
    else load()
  }

  if (!profile) return null
  const incoming = rooms.filter((r) => r.status === 'invited' && r.guest_id === profile.id)
  const mine = rooms.filter((r) => !(r.status === 'invited' && r.guest_id === profile.id))

  return (
    <>
      <Stage />
      <TopNav />
      <div className="page stack" style={{ gap: 22 }}>
        <div className="tc stack" style={{ gap: 6 }}>
          <h2>{t(lang, 'hi')} {nameOf(profile)} ❤️</h2>
          <div className="row" style={{ justifyContent: 'center' }}>
            <span className="muted small">{t(lang, 'myUsername')}:</span>
            <span className="chip" dir="ltr">@{profile.username}</span>
            <button
              className="btn ghost sm"
              onClick={() => {
                navigator.clipboard?.writeText(profile.username)
                setToast(t(lang, 'copied'))
                setTimeout(() => setToast(null), 1500)
              }}
            >
              {t(lang, 'copy')}
            </button>
          </div>
          <span className="muted small">{t(lang, 'shareUsername')}</span>
        </div>

        {incoming.length > 0 && (
          <section className="panel stack">
            <h3>💌 {t(lang, 'invites')}</h3>
            <ul className="list">
              {incoming.map((r) => (
                <li key={r.id}>
                  <span>
                    <b>{nameOf(people[r.host_id])}</b> {t(lang, 'invitesYou')} · {r.lang === 'ar' ? 'عربي' : 'English'}
                  </span>
                  <span className="row">
                    <button className="btn sm" onClick={() => setStatus(r.id, 'active')}>{t(lang, 'accept')}</button>
                    <button className="btn ghost sm" onClick={() => setStatus(r.id, 'declined')}>{t(lang, 'decline')}</button>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <form className="panel stack" onSubmit={invite}>
          <h3>{t(lang, 'inviteTitle')}</h3>
          <div className="row wrap" style={{ alignItems: 'end' }}>
            <div className="field grow" style={{ minWidth: 200 }}>
              <label htmlFor="pu">{t(lang, 'partnerUsername')}</label>
              <input id="pu" className="input" dir="ltr" placeholder="@username" value={partner} onChange={(e) => setPartner(e.target.value)} required autoCapitalize="off" />
            </div>
            <div className="field" style={{ minWidth: 150 }}>
              <label>{t(lang, 'gameLang')}</label>
              <div className="tabs">
                <button type="button" className={gameLang === 'ar' ? 'on' : ''} onClick={() => setGameLang('ar')}>عربي</button>
                <button type="button" className={gameLang === 'en' ? 'on' : ''} onClick={() => setGameLang('en')}>English</button>
              </div>
            </div>
          </div>
          {err && <div className="err">{err}</div>}
          <button className="btn big" disabled={busy}>{t(lang, 'sendInvite')}</button>
        </form>

        {mine.length > 0 && (
          <section className="panel stack">
            <h3>{t(lang, 'openGames')}</h3>
            <ul className="list">
              {mine.map((r) => {
                const other = people[r.host_id === profile.id ? r.guest_id : r.host_id]
                return (
                  <li key={r.id}>
                    <span>
                      ❤️ <b>{nameOf(other)}</b>{' '}
                      {r.status === 'invited' && <span className="muted small">· {t(lang, 'waitingAccept')}</span>}
                    </span>
                    <span className="row">
                      <Link className="btn sm" to={`/room/${r.id}`}>{t(lang, 'resume')}</Link>
                      <button className="btn ghost sm" onClick={() => setStatus(r.id, 'cancelled')}>{t(lang, 'cancel')}</button>
                    </span>
                  </li>
                )
              })}
            </ul>
          </section>
        )}
      </div>
      <Toast text={toast} />
    </>
  )
}
