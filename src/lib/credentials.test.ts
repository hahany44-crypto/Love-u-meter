import { describe, expect, it } from 'vitest'
import { normalizeUsername, pinPassword, usernameToEmail, validPin, validUsername } from './credentials'

describe('credentials', () => {
  it('maps a username to the internal email, ignoring case and spaces', () => {
    expect(usernameToEmail(' Hany ')).toBe('hany@players.loveumeter.app')
  })
  it('builds the same password whatever the username case', () => {
    expect(pinPassword('0420', 'Hany')).toBe('lum-0420-hany')
    expect(pinPassword('0420', ' HANY')).toBe('lum-0420-hany')
  })
  it('accepts exactly four digits as a PIN', () => {
    expect(validPin('1234')).toBe(true)
    expect(validPin('12a4')).toBe(false)
    expect(validPin('123')).toBe(false)
    expect(validPin('12345')).toBe(false)
  })
  it('validates usernames', () => {
    expect(validUsername('hany_44')).toBe(true)
    expect(validUsername('ha')).toBe(false)
    expect(validUsername('هاني')).toBe(false)
    expect(normalizeUsername(' @Hany ')).toBe('hany')
  })
})
