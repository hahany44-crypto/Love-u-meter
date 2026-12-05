import { describe, expect, it } from 'vitest'
import { makeAuthStorage, type KV } from './authStorage'

const mem = (): KV & { data: Map<string, string> } => {
  const data = new Map<string, string>()
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: (k) => void data.delete(k) }
}

describe('auth storage', () => {
  it('keeps the session in localStorage when remember me is on', () => {
    const local = mem(), session = mem()
    const s = makeAuthStorage(local, session, () => true)
    s.setItem('tok', 'x')
    expect(local.data.get('tok')).toBe('x')
    expect(session.data.has('tok')).toBe(false)
  })
  it('keeps the session only for this browser session when remember me is off', () => {
    const local = mem(), session = mem()
    const s = makeAuthStorage(local, session, () => false)
    s.setItem('tok', 'x')
    expect(local.data.has('tok')).toBe(false)
    expect(s.getItem('tok')).toBe('x')
  })
  it('removes the token from both places on sign-out', () => {
    const local = mem(), session = mem()
    local.setItem('tok', 'a'); session.setItem('tok', 'b')
    makeAuthStorage(local, session, () => true).removeItem('tok')
    expect(local.data.size + session.data.size).toBe(0)
  })
})
