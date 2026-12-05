import { useSyncExternalStore } from 'react'
import type { Lang } from '../content/types'

const S = {
  appName: { ar: 'Love U Meter', en: 'Love U Meter' },
  tagline: { ar: 'تلات مراحل. كام في المية متوافقين؟ والأهم: إيه اللي بيجمعكم.', en: 'Three rounds. How compatible are you? More importantly: what brings you together.' },
  login: { ar: 'تسجيل الدخول', en: 'Log in' },
  signup: { ar: 'حساب جديد', en: 'Sign up' },
  email: { ar: 'الإيميل', en: 'Email' },
  password: { ar: 'الباسورد', en: 'Password' },
  username: { ar: 'اسم المستخدم (إنجليزي، من غير مسافات)', en: 'Username (letters, numbers, _ .)' },
  displayName: { ar: 'اسمك اللي هيظهر', en: 'Display name' },
  go: { ar: 'يلا', en: "Let's go" },
  usernameTaken: { ar: 'اسم المستخدم ده مأخود، جرّب غيره', en: 'That username is taken' },
  usernameBad: { ar: 'اسم المستخدم لازم يكون من 3 لـ 20 حرف إنجليزي أو رقم', en: 'Username: 3–20 letters, numbers, _ or .' },
  checkEmail: { ar: 'الحساب اتعمل بس محتاج تأكيد. صاحب اللعبة لازم يقفل Confirm email في Supabase.', en: 'Account created but it needs confirming. The game owner must turn off Confirm email in Supabase.' },
  pin: { ar: 'الرقم السري (4 أرقام)', en: 'PIN (4 digits)' },
  pinBad: { ar: 'الرقم السري لازم يكون 4 أرقام', en: 'The PIN must be 4 digits' },
  pinWarn: { ar: 'احفظ الرقم السري كويس، مفيش طريقة نرجّعهولك.', en: "Keep your PIN safe. There's no way to recover it." },
  remember: { ar: 'تذكرني', en: 'Remember me' },
  legacyLink: { ar: 'عامل حساب قديم بالإيميل؟ ادخل من هنا', en: 'Made your account with an email? Log in here' },
  pinLink: { ar: 'رجوع للدخول باسم المستخدم والرقم السري', en: 'Back to username and PIN' },
  wrongLogin: { ar: 'اسم المستخدم أو الرقم السري غلط', en: 'Wrong username or PIN' },
  genderQ: { ar: 'انت ولد ولا بنت؟ عشان نكلمك صح 😊', en: 'Are you a boy or a girl? So we talk to you right 😊' },
  boy: { ar: 'ولد', en: 'Boy' },
  girl: { ar: 'بنت', en: 'Girl' },
  genderPick: { ar: 'اختار ولد أو بنت', en: 'Pick boy or girl' },
  logout: { ar: 'خروج', en: 'Log out' },
  hi: { ar: 'أهلًا', en: 'Hi' },
  inviteTitle: { ar: 'ابدأ لعبة جديدة', en: 'Start a new game' },
  partnerUsername: { ar: 'اسم المستخدم بتاع شريكك', en: "Your partner's username" },
  gameLang: { ar: 'لغة اللعبة', en: 'Game language' },
  sendInvite: { ar: 'ابعت الدعوة 💌', en: 'Send invite 💌' },
  noSuchUser: { ar: 'مفيش حد بالاسم ده', en: 'No player with that username' },
  notYourself: { ar: 'مينفعش تعزم نفسك 😅', en: "You can't invite yourself 😅" },
  invites: { ar: 'دعوات ليك', en: 'Invites for you' },
  invitesYou: { ar: 'عازمك على لعبة', en: 'invites you to play' },
  accept: { ar: 'قبول', en: 'Accept' },
  decline: { ar: 'رفض', en: 'Decline' },
  openGames: { ar: 'ألعاب شغالة', en: 'Games in progress' },
  resume: { ar: 'كمّل', en: 'Resume' },
  waitingAccept: { ar: 'مستني يقبل الدعوة', en: 'Waiting for them to accept' },
  cancel: { ar: 'إلغاء', en: 'Cancel' },
  history: { ar: 'تاريخكم', en: 'Your history' },
  myUsername: { ar: 'اسم المستخدم بتاعك', en: 'Your username' },
  shareUsername: { ar: 'ابعته لشريكك عشان يعزمك', en: 'Share it so your partner can invite you' },
  copy: { ar: 'نسخ', en: 'Copy' },
  copied: { ar: 'اتنسخ ✓', en: 'Copied ✓' },
  setupTitle: { ar: 'محتاجين نربط Supabase', en: 'Connect Supabase first' },
  setupBody: { ar: 'ضيف VITE_SUPABASE_URL و VITE_SUPABASE_ANON_KEY في ملف .env أو في إعدادات Vercel.', en: 'Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env or in Vercel settings.' },
  loading: { ar: 'ثانية واحدة…', en: 'One moment…' },
  back: { ar: 'رجوع', en: 'Back' },
  home: { ar: 'الرئيسية', en: 'Home' },
} satisfies Record<string, Record<Lang, string>>

export type Key = keyof typeof S
export const t = (lang: Lang, k: Key) => S[k][lang]

// ---- App (outside a room) language, remembered on this device.
let uiLang: Lang = (localStorage.getItem('lum.lang') as Lang) || 'ar'
const subs = new Set<() => void>()
export function setUiLang(l: Lang) {
  uiLang = l
  localStorage.setItem('lum.lang', l)
  subs.forEach((f) => f())
}
export function useUiLang(): Lang {
  return useSyncExternalStore(
    (f) => (subs.add(f), () => subs.delete(f)),
    () => uiLang,
  )
}

export function applyDir(lang: Lang) {
  document.documentElement.lang = lang
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
}
