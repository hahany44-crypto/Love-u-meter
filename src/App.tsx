import { useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './lib/auth'
import { configured } from './lib/supabase'
import { applyDir, t, useUiLang } from './lib/i18n'
import { Stage } from './components/ui'
import AuthPage from './pages/AuthPage'
import HomePage from './pages/HomePage'
import RoomPage from './pages/RoomPage'
import HistoryPage from './pages/HistoryPage'
import GenderPage from './pages/GenderPage'

function Routed() {
  const { session, profile, ready } = useAuth()
  const lang = useUiLang()
  useEffect(() => applyDir(lang), [lang])
  if (!ready) return <><Stage /><div className="center muted">{t(lang, 'loading')}</div></>
  if (!session) return <AuthPage />
  if (profile && !profile.gender) return <GenderPage />
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/room/:id" element={<RoomPage />} />
      <Route path="/history" element={<HistoryPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  const lang = useUiLang()
  if (!configured) {
    return (
      <>
        <Stage />
        <div className="center">
          <div className="panel stack tc" style={{ maxWidth: 520 }}>
            <h2>{t(lang, 'setupTitle')}</h2>
            <p className="muted">{t(lang, 'setupBody')}</p>
          </div>
        </div>
      </>
    )
  }
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routed />
      </AuthProvider>
    </BrowserRouter>
  )
}
