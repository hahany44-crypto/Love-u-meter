import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import { t, useUiLang } from '../lib/i18n'
import { Stage } from '../components/ui'
import { GenderButtons } from './AuthPage'
import type { Gender } from '../lib/gender'

// Shown once to players whose profile has no gender yet (accounts made before v2).
export default function GenderPage() {
  const lang = useUiLang()
  const { profile, refresh } = useAuth()
  const [err, setErr] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function pick(g: Gender) {
    if (!profile || busy) return
    setBusy(true)
    const { error } = await supabase.from('profiles').update({ gender: g }).eq('id', profile.id)
    setBusy(false)
    if (error) return setErr(error.message)
    await refresh()
  }

  return (
    <>
      <Stage />
      <div className="center">
        <div className="panel stack tc" style={{ width: 'min(420px, 100%)' }}>
          <div className="big-emoji">💞</div>
          <h2 style={{ lineHeight: 1.5 }}>{t(lang, 'genderQ')}</h2>
          <GenderButtons value={null} onPick={pick} />
          {err && <div className="err">{err}</div>}
        </div>
      </div>
    </>
  )
}
