import { useEffect, useState } from 'react'

export function useLoginLockoutCountdown(retryAvailableAt: string | undefined) {
  const [secondsLeft, setSecondsLeft] = useState(0)

  useEffect(() => {
    if (!retryAvailableAt) {
      setSecondsLeft(0)
      return
    }

    const tick = () => {
      const diff = new Date(retryAvailableAt).getTime() - Date.now()
      setSecondsLeft(Math.max(0, Math.ceil(diff / 1000)))
    }

    tick()
    const id = window.setInterval(tick, 500)
    return () => window.clearInterval(id)
  }, [retryAvailableAt])

  return secondsLeft
}