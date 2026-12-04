import { useEffect, useMemo, useState, type ReactNode } from 'react'

export function Stage({ photo }: { photo?: string | null }) {
  return (
    <div className="stage" aria-hidden>
      {photo ? (
        <>
          <img className="photo" src={photo} alt="" />
          <div className="tint" />
        </>
      ) : null}
      <div className="beams" />
      <div className="floor" />
    </div>
  )
}

export function Brand() {
  return (
    <a href="/" className="brand">
      <span>Love</span>
      <span className="u">U</span>
      <span>Meter</span>
    </a>
  )
}

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L']
const AR_LETTERS = ['أ', 'ب', 'ج', 'د', 'هـ', 'و', 'ز', 'ح', 'ط', 'ي', 'ك', 'ل']

export function Choice({
  index, label, selected, state, disabled, onClick,
}: {
  index: number
  label: ReactNode
  selected?: boolean
  state?: 'right' | 'dim'
  disabled?: boolean
  onClick?: () => void
}) {
  const cls = ['loz', selected ? 'sel' : '', state ?? ''].join(' ')
  return (
    <div className="loz-wrap">
      <button type="button" className={cls} disabled={disabled} onClick={onClick}>
        <span>
          <b className="tag">{(document.documentElement.dir === 'rtl' ? AR_LETTERS : LETTERS)[index]}{document.documentElement.dir === 'rtl' ? '' : ':'}</b>
          <span>{label}</span>
        </span>
      </button>
    </div>
  )
}

export function QuestionBox({ children, emoji }: { children: ReactNode; emoji?: string }) {
  return (
    <div className="loz-wrap">
      <div className="loz question">
        <span>
          {emoji ? <span className="emoji">{emoji}</span> : null}
          <span>{children}</span>
        </span>
      </div>
    </div>
  )
}

/** Animated number from 0 to `to`. */
export function useCountUp(to: number, ms = 1600) {
  const [v, setV] = useState(0)
  useEffect(() => {
    let raf = 0
    const start = performance.now()
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / ms)
      setV(Math.round(to * (1 - Math.pow(1 - p, 3))))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [to, ms])
  return v
}

/** The Love U Meter gauge: a half-dial with a heart-tipped needle. */
export function Meter({ value, label }: { value: number; label?: string }) {
  const v = useCountUp(value)
  const angle = -90 + (v / 100) * 180
  const r = 120
  const arc = (from: number, to: number) => {
    const a0 = ((from - 180) * Math.PI) / 180
    const a1 = ((to - 180) * Math.PI) / 180
    return `M ${150 + r * Math.cos(a0)} ${150 + r * Math.sin(a0)} A ${r} ${r} 0 0 1 ${150 + r * Math.cos(a1)} ${150 + r * Math.sin(a1)}`
  }
  return (
    <div className="meter">
      <svg viewBox="0 0 300 170" role="img" aria-label={`${value}%`}>
        <defs>
          <linearGradient id="mg" x1="0" x2="1">
            <stop offset="0" stopColor="#ffc9d3" />
            <stop offset="0.6" stopColor="#ff5c7a" />
            <stop offset="1" stopColor="#e3173e" />
          </linearGradient>
        </defs>
        <path d={arc(0, 180)} stroke="rgba(255,201,211,.16)" strokeWidth="22" fill="none" strokeLinecap="round" />
        {v > 0 && <path d={arc(0, (v / 100) * 180)} stroke="url(#mg)" strokeWidth="22" fill="none" strokeLinecap="round" />}
        {[0, 25, 50, 75, 100].map((tk) => {
          const a = ((tk / 100) * 180 - 180) * (Math.PI / 180)
          return (
            <line key={tk} x1={150 + 98 * Math.cos(a)} y1={150 + 98 * Math.sin(a)} x2={150 + 88 * Math.cos(a)} y2={150 + 88 * Math.sin(a)} stroke="rgba(255,244,246,.5)" strokeWidth="2" />
          )
        })}
        <g transform={`rotate(${angle} 150 150)`}>
          <line x1="150" y1="150" x2="150" y2="52" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
          <text x="150" y="52" textAnchor="middle" dominantBaseline="middle" fontSize="22">❤️</text>
        </g>
        <circle cx="150" cy="150" r="10" fill="#fff" />
      </svg>
      <div className="num">{v}%</div>
      {label ? <div className="lbl">{label}</div> : null}
    </div>
  )
}

export function Confetti({ count = 40 }: { count?: number }) {
  const bits = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 1.2,
        dur: 2.6 + Math.random() * 2.4,
        size: 14 + Math.random() * 18,
        ch: ['❤️', '💖', '💕', '✨', '🤍'][i % 5],
      })),
    [count],
  )
  return (
    <div className="confetti" aria-hidden>
      {bits.map((b, i) => (
        <i key={i} style={{ left: `${b.left}%`, animationDelay: `${b.delay}s`, animationDuration: `${b.dur}s`, fontSize: b.size }}>
          {b.ch}
        </i>
      ))}
    </div>
  )
}

export function Toast({ text }: { text: string | null }) {
  if (!text) return null
  return (
    <div className="toast" role="status">
      <div>{text}</div>
    </div>
  )
}

export function Waiting({ text }: { text: string }) {
  return (
    <div className="waiting">
      <span className="pulse-heart">❤️</span>
      <span>{text}</span>
    </div>
  )
}
