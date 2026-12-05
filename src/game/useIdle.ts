import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * `idle` turns true after `ms` with no poke. Each poke (a keystroke) resets the timer
 * and clears `idle`. The timer restarts when any of `deps` changes.
 */
export function useIdle(ms: number, deps: unknown[]): [idle: boolean, poke: () => void] {
  const [idle, setIdle] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const poke = useCallback(() => {
    setIdle(false)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setIdle(true), ms)
  }, [ms])
  useEffect(() => {
    poke()
    return () => clearTimeout(timer.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return [idle, poke]
}
