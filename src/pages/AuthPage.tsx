import { useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'
import { t, useUiLang, setUiLang } from '../lib/i18n'
import { Stage } from '../components/ui'
import { normalizeUsername, pinPassword, usernameToEmail, validPin, validUsername } from '../lib/credentials'
import { LAST_USER_KEY, rememberOn, setRemember } from '../lib/authStorage'
import type { Gender } from '../lib/gender'

export function GenderButtons({ value, onPick }: { value: Gender | null; onPick: (g: Gender) => void }) {
  const lang = useUiLang()
  return (
    <div className="tabs" role="radiogroup" aria-label={t(lang, 'genderQ')}>
      <button type="button" role="radio" aria-checked={value === 'm'} className={value === 'm' ? 'on' : ''} onClick={() => onPick('m')}>🧔 {t(lang, 'boy')}</button>
      <button type="button" role="radio" aria-checked={value === 'f'} className={value === 'f' ? 'on' : ''} onClick={() => onPick('f')}>👩 {t(lang, 'girl')}</button>
    </div>
  )
}

export default function AuthPage() {
  const lang = useUiLang()
  const [mode, setMode] = useState<'login' | 'signup'>(() => (localStorage.getItem(LAST_USER_KEY) ? 'login' : 'signup'))
  const [username, setUsername] = useState(() => localStorage.getItem(LAST_USER_KEY) ?? '')
  const [pin, setPin] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [gender, setGender] = useState<Gender | null>(null)
  const [remember, setRem] = useState(rememberOn())
  // v1 accounts were made with a real email and password; they keep logging in that way.
  const [legacy, setLegacy] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setErr(null)
    setInfo(null)
    if (legacy) {
      setBusy(true)
      setRemember(remember)
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
      setBusy(false)
      if (error) setErr(/invalid/i.test(error.message) ? t(lang, 'wrongLogin') : error.message)
      return
    }
    if (!validUsername(username)) return setErr(t(lang, 'usernameBad'))
    if (!validPin(pin)) return setErr(t(lang, 'pinBad'))
    const u = normalizeUsername(username)
    setBusy(true)
    // storage choice must be set before the session is written
    setRemember(remember, u)
    try {
      if (mode === 'signup') {
        if (!gender) throw new Error(t(lang, 'genderPick'))
        const { data: free, error: e1 } = await supabase.rpc('username_available', { name: u })
        if (e1) throw e1
        if (!free) throw new Error(t(lang, 'usernameTaken'))
        const { data, error } = await supabase.auth.signUp({
          email: usernameToEmail(u),
          password: pinPassword(pin, u),
          options: { data: { username: username.trim().replace(/^@/, ''), display_name: displayName.trim() || u, gender } },
        })
        if (error) throw error
        if (!data.session) setInfo(t(lang, 'checkEmail'))
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: usernameToEmail(u), password: pinPassword(pin, u) })
        if (error) throw new Error(/invalid/i.test(error.message) ? t(lang, 'wrongLogin') : error.message)
      }
    } catch (e: any) {
      setErr(e.message ?? String(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <Stage />
      <div className="center">
        <div className="stack" style={{ width: 'min(440px, 100%)' }}>
          <div className="tc stack" style={{ gap: 8 }}>
            <h1 className="hero-title">
              Love <span className="u">U</span> Meter
            </h1>
            <p className="muted" style={{ margin: 0 }}>{t(lang, 'tagline')}</p>
          </div>

          <form className="panel stack" onSubmit={submit}>
            <div className="tabs">
              <button type="button" className={mode === 'login' ? 'on' : ''} onClick={() => setMode('login')}>{t(lang, 'login')}</button>
              <button type="button" className={mode === 'signup' ? 'on' : ''} onClick={() => { setMode('signup'); setLegacy(false) }}>{t(lang, 'signup')}</button>
            </div>

            {legacy ? (
              <>
                <div className="field">
                  <label htmlFor="em">{t(lang, 'email')}</label>
                  <input id="em" className="input" dir="ltr" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
                </div>
                <div className="field">
                  <label htmlFor="pw">{t(lang, 'password')}</label>
                  <input id="pw" className="input" dir="ltr" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
                </div>
              </>
            ) : (<>
            {mode === 'signup' && (
              <div className="field">
                <label htmlFor="dn">{t(lang, 'displayName')}</label>
                <input id="dn" className="input" value={displayName} onChange={(e) => setDisplayName(e.target.value)} maxLength={30} />
              </div>
            )}
            <div className="field">
              <label htmlFor="un">{t(lang, 'username')}</label>
              <input id="un" className="input" dir="ltr" value={username} onChange={(e) => setUsername(e.target.value)} required autoCapitalize="off" autoCorrect="off" autoComplete="username" />
            </div>
            <div className="field">
              <label htmlFor="pin">{t(lang, 'pin')}</label>
              <input
                id="pin" className="input pin" dir="ltr" type="password" inputMode="numeric" pattern="[0-9]{4}" maxLength={4}
                value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))} required
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              />
              {mode === 'signup' && <span className="muted small">{t(lang, 'pinWarn')}</span>}
            </div>
            {mode === 'signup' && (
              <div className="field">
                <label>{t(lang, 'genderQ')}</label>
                <GenderButtons value={gender} onPick={setGender} />
              </div>
            )}
            </>)}
            <label className="check">
              <input type="checkbox" checked={remember} onChange={(e) => setRem(e.target.checked)} />
              <span>{t(lang, 'remember')}</span>
            </label>

            {err && <div className="err">{err}</div>}
            {info && <div className="ok">{info}</div>}

            <button className="btn big" disabled={busy}>{mode === 'login' || legacy ? t(lang, 'login') : t(lang, 'signup')}</button>
            {mode === 'login' && (
              <button type="button" className="btn ghost sm" onClick={() => { setLegacy(!legacy); setErr(null) }}>
                {legacy ? t(lang, 'pinLink') : t(lang, 'legacyLink')}
              </button>
            )}
          </form>

          <div className="tc">
            <button className="btn ghost sm" onClick={() => setUiLang(lang === 'ar' ? 'en' : 'ar')}>
              {lang === 'ar' ? 'English' : 'عربي'}
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
