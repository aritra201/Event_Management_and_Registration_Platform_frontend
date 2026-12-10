import { useCallback, useEffect, useState } from 'react'

export function useCooldown(seconds = 30) {
  const [remaining, setRemaining] = useState(0)

  useEffect(() => {
    if (remaining <= 0) return undefined
    const id = window.setInterval(() => {
      setRemaining((n) => (n <= 1 ? 0 : n - 1))
    }, 1000)
    return () => window.clearInterval(id)
  }, [remaining])

  const start = useCallback(() => setRemaining(seconds), [seconds])

  return { remaining, start, isActive: remaining > 0 }
}