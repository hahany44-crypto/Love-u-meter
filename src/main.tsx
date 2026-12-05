import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/alexandria/400.css'
import '@fontsource/alexandria/600.css'
import '@fontsource/alexandria/800.css'
import '@fontsource/alexandria/900.css'
import './index.css'
import App from './App.tsx'
import { Analytics } from '@vercel/analytics/react'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    {/* drop query strings (e.g. ?pair=<ids>) so player ids never reach analytics */}
    <Analytics beforeSend={(e) => ({ ...e, url: e.url.split('?')[0] })} />
  </StrictMode>,
)
