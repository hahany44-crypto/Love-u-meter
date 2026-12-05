// Players sign in with a username and a 4-digit PIN. Supabase Auth needs an
// email and a 6+ character password, so both are derived from those two.
// The email is never shown and never receives mail.

export const EMAIL_DOMAIN = 'players.loveumeter.app'

export const normalizeUsername = (u: string) => u.trim().replace(/^@/, '').toLowerCase()
export const validUsername = (u: string) => /^[A-Za-z0-9_.]{3,20}$/.test(u.trim().replace(/^@/, ''))
export const validPin = (p: string) => /^\d{4}$/.test(p)
export const usernameToEmail = (u: string) => `${normalizeUsername(u)}@${EMAIL_DOMAIN}`
export const pinPassword = (pin: string, u: string) => `lum-${pin}-${normalizeUsername(u)}`
