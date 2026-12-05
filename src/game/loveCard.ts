import QRCode from 'qrcode'
import type { Lang } from '../content/types'

export type CardData = {
  lang: Lang
  names: [string, string]
  usernames: [string, string]
  last: number
  avg: number
  games: number
  topTopic?: string
  line: string
  qrUrl: string
}

export const CARD_W = 1080
export const CARD_H = 1350

/** The couple's history page; the same URL from either player's side. */
export function historyUrl(origin: string, a: string, b: string) {
  const [low, high] = a < b ? [a, b] : [b, a]
  return `${origin}/history?pair=${low}_${high}`
}

/** From `?pair=low_high`, the other player's id, or null when I'm not one of the two. */
export function pairFromParam(pair: string | null, me: string): string | null {
  if (!pair) return null
  const ids = pair.split('_')
  if (ids.length !== 2 || !ids.includes(me)) return null
  return ids[0] === me ? ids[1] : ids[0]
}

const TXT = {
  warn: {
    ar: 'احفظوها عندكم وبلاش حد يشوفها، عشان اليوزر نيم والأهم عشان الحسد 🥹',
    en: "Keep this card to yourselves: it has your usernames, and more importantly, we don't want anyone jinxing you 🥹",
  },
  last: { ar: 'آخر نتيجة', en: 'Last score' },
  avg: { ar: 'المتوسط', en: 'Average' },
  games: { ar: 'ألعاب', en: 'Games' },
  scan: { ar: 'امسحوا الكود وشوفوا تاريخكم', en: 'Scan to see your story' },
  top: { ar: 'أكتر حاجة بتجمعكم', en: 'What brings you together most' },
}

function css(name: string, fallback: string) {
  if (typeof document === 'undefined') return fallback
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback
}

/** Splits text into lines that fit `max` px. */
function wrap(ctx: CanvasRenderingContext2D, text: string, max: number) {
  const out: string[] = []
  let line = ''
  for (const w of text.split(/\s+/)) {
    const next = line ? `${line} ${w}` : w
    if (ctx.measureText(next).width > max && line) {
      out.push(line)
      line = w
    } else line = next
  }
  if (line) out.push(line)
  return out
}

/** Draws the couple's love card (1080×1350) onto `canvas`, colours taken from the page's CSS tokens. */
export async function drawLoveCard(canvas: HTMLCanvasElement, d: CardData): Promise<void> {
  canvas.width = CARD_W
  canvas.height = CARD_H
  const ctx = canvas.getContext('2d')!
  const c = {
    ink: css('--ink', '#12020a'), wine: css('--wine', '#2c0612'), wine2: css('--wine-2', '#4a0b1d'),
    red: css('--red', '#e3173e'), rose: css('--rose', '#ff5c7a'), blush: css('--blush', '#ffc9d3'), pearl: css('--pearl', '#fff4f6'),
  }
  const display = css('--display', 'sans-serif')
  const body = css('--body', 'sans-serif')
  await document.fonts?.ready
  const rtl = d.lang === 'ar'
  const T = (k: keyof typeof TXT) => TXT[k][d.lang]
  const cx = CARD_W / 2

  // background
  const bg = ctx.createRadialGradient(cx, 260, 80, cx, 700, 1100)
  bg.addColorStop(0, c.wine2)
  bg.addColorStop(0.6, c.wine)
  bg.addColorStop(1, c.ink)
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, CARD_W, CARD_H)
  ctx.strokeStyle = c.rose
  ctx.lineWidth = 4
  ctx.globalAlpha = 0.5
  ctx.strokeRect(36, 36, CARD_W - 72, CARD_H - 72)
  ctx.globalAlpha = 1

  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  ctx.direction = rtl ? 'rtl' : 'ltr'

  ctx.fillStyle = c.blush
  ctx.font = `900 64px ${display}`
  ctx.fillText('Love U Meter', cx, 140)

  // names
  ctx.fillStyle = c.pearl
  ctx.font = `900 92px ${display}`
  const names = `${d.names[0]} ❤️ ${d.names[1]}`
  let size = 92
  while (ctx.measureText(names).width > CARD_W - 160 && size > 48) ctx.font = `900 ${(size -= 4)}px ${display}`
  ctx.fillText(names, cx, 270)
  ctx.direction = 'ltr'
  ctx.fillStyle = c.blush
  ctx.font = `600 36px ${body}`
  ctx.fillText(`@${d.usernames[0]}   ·   @${d.usernames[1]}`, cx, 330)
  ctx.direction = rtl ? 'rtl' : 'ltr'

  // big score
  ctx.fillStyle = c.red
  ctx.shadowColor = c.rose
  ctx.shadowBlur = 40
  ctx.font = `900 200px ${display}`
  ctx.fillText(`${d.last}%`, cx, 560)
  ctx.shadowBlur = 0
  ctx.fillStyle = c.blush
  ctx.font = `700 30px ${body}`
  ctx.fillText(T('last'), cx, 615)

  // stats
  const stats: [string, string][] = [[`${d.games}`, T('games')], [`${d.avg}%`, T('avg')]]
  stats.forEach(([v, l], i) => {
    const x = cx + (i === 0 ? -170 : 170) * (rtl ? -1 : 1)
    ctx.fillStyle = c.pearl
    ctx.font = `900 72px ${display}`
    ctx.fillText(v, x, 730)
    ctx.fillStyle = c.blush
    ctx.font = `600 30px ${body}`
    ctx.fillText(l, x, 772)
  })

  let y = 850
  if (d.topTopic) {
    ctx.fillStyle = c.blush
    ctx.font = `600 30px ${body}`
    ctx.fillText(`${T('top')}: ${d.topTopic}`, cx, y)
    y += 64
  }

  // love line
  ctx.fillStyle = c.pearl
  ctx.font = `800 36px ${body}`
  for (const l of wrap(ctx, rtl ? `«${d.line}»` : `“${d.line}”`, CARD_W - 200).slice(0, 2)) {
    ctx.fillText(l, cx, y)
    y += 56
  }

  // QR on white, wine modules
  const qr = document.createElement('canvas')
  await QRCode.toCanvas(qr, d.qrUrl, { width: 220, margin: 1, color: { dark: c.wine, light: '#ffffff' } })
  const qx = rtl ? 110 : CARD_W - 110 - 240
  const qy = CARD_H - 360
  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  ctx.roundRect(qx, qy, 240, 240, 20)
  ctx.fill()
  ctx.drawImage(qr, qx + 10, qy + 10, 220, 220)
  ctx.fillStyle = c.blush
  ctx.font = `600 24px ${body}`
  ctx.fillText(T('scan'), qx + 120, qy + 278)

  // warning, beside the QR
  const wx = rtl ? CARD_W - 90 : 90
  const wMax = CARD_W - 180 - 280
  ctx.textAlign = rtl ? 'right' : 'left'
  ctx.fillStyle = c.pearl
  ctx.font = `700 30px ${body}`
  let wy = qy + 60
  for (const l of wrap(ctx, T('warn'), wMax)) {
    ctx.fillText(l, wx, wy)
    wy += 52
  }
}

/** Saves the card: the share sheet with an image file when the browser has one, otherwise a download. */
export async function saveCard(canvas: HTMLCanvasElement, fileName = 'love-u-meter.png') {
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/png'))
  if (!blob) return
  const file = new File([blob], fileName, { type: 'image/png' })
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean }
  if (nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({ files: [file], title: 'Love U Meter' })
      return
    } catch (e: any) {
      if (e?.name === 'AbortError') return
    }
  }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = fileName
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

/** A stable love line for a couple and game count, so the card doesn't change on every render. */
export function lineIndex(seed: string, n: number) {
  let h = 0
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return h % n
}
