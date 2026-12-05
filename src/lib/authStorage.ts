export type KV = { getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void }

export const REMEMBER_KEY = 'lum.remember'
export const LAST_USER_KEY = 'lum.lastUser'

/** Session storage for Supabase auth that honours the "remember me" choice. */
export function makeAuthStorage(local: KV, session: KV, remember: () => boolean): KV {
  return {
    getItem: (k) => local.getItem(k) ?? session.getItem(k),
    setItem: (k, v) => {
      if (remember()) {
        local.setItem(k, v)
        session.removeItem(k)
      } else {
        session.setItem(k, v)
        local.removeItem(k)
      }
    },
    removeItem: (k) => {
      local.removeItem(k)
      session.removeItem(k)
    },
  }
}

export const rememberOn = () => localStorage.getItem(REMEMBER_KEY) !== '0'
export function setRemember(on: boolean, username?: string) {
  localStorage.setItem(REMEMBER_KEY, on ? '1' : '0')
  if (on && username) localStorage.setItem(LAST_USER_KEY, username)
  if (!on) localStorage.removeItem(LAST_USER_KEY)
}
