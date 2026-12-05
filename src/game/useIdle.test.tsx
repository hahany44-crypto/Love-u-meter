// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useIdle } from './useIdle'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
let state: { idle: boolean; poke: () => void }
function Probe() {
  const [idle, poke] = useIdle(30000, ['step'])
  state = { idle, poke }
  return null
}

describe('useIdle (suggestion after 30 s with no typing)', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('turns idle after 30 s with no keystroke', () => {
    act(() => createRoot(document.createElement('div')).render(<Probe />))
    act(() => vi.advanceTimersByTime(29999))
    expect(state.idle).toBe(false)
    act(() => vi.advanceTimersByTime(1))
    expect(state.idle).toBe(true)
  })

  it('never turns idle while the player keeps typing', () => {
    act(() => createRoot(document.createElement('div')).render(<Probe />))
    for (let s = 0; s < 10; s++) {
      act(() => vi.advanceTimersByTime(20000))
      expect(state.idle).toBe(false)
      act(() => state.poke())
    }
    expect(state.idle).toBe(false)
    act(() => vi.advanceTimersByTime(30000))
    expect(state.idle).toBe(true)
    act(() => state.poke())
    expect(state.idle).toBe(false)
  })
})
