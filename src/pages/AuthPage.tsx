import { useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'
import { t, useUiLang, setUiLang } from '../lib/i18n'
import { Stage } from '../components/ui'

export default function AuthPage() {
  const lang = useUiLang()
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setErr(null)
    setInfo(null)
    setBusy(true)
    try {
      if (mode === 'signup') {
        const u = username.trim()
        if (!/^[A-Za-z0-9_.]{3,20}$/.test(u)) throw new Error(t(lang, 'usernameBad'))
        const { data: free, error: e1 } = await supabase.rpc('username_available', { name: u })
        if (e1) throw e1
        if (!free) throw new Error(t(lang, 'usernameTaken'))
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { username: u, display_name: displayName.trim() || u },
            emailRedirectTo: window.location.origin,
          },
        })
        if (error) throw error
        if (!data.session) setInfo(t(lang, 'checkEmail'))
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
        if (error) throw error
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
              <button type="button" className={mode === 'signup' ? 'on' : ''} onClick={() => setMode('signup')}>{t(lang, 'signup')}</button>
            </div>

            {mode === 'signup' && (
              <>
                <div className="field">
                  <label htmlFor="dn">{t(lang, 'displayName')}</label>
                  <input id="dn" className="input" value={displayName} onChange={(e) => setDisplayName(e.target.value)} maxLength={30} />
                </div>
                <div className="field">
                  <label htmlFor="un">{t(lang, 'username')}</label>
                  <input id="un" className="input" dir="ltr" value={username} onChange={(e) => setUsername(e.target.value)} required autoCapitalize="off" autoCorrect="off" />
                </div>
              </>
            )}
            <div className="field">
              <label htmlFor="em">{t(lang, 'email')}</label>
              <input id="em" className="input" dir="ltr" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
            </div>
            <div className="field">
              <label htmlFor="pw">{t(lang, 'password')}</label>
              <input id="pw" className="input" dir="ltr" type="password" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
            </div>

            {err && <div className="err">{err}</div>}
            {info && <div className="ok">{info}</div>}

            <button className="btn big" disabled={busy}>{mode === 'login' ? t(lang, 'login') : t(lang, 'signup')}</button>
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
