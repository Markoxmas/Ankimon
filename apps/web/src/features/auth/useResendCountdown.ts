import { useEffect, useState } from 'react'

export function useResendCountdown(resendAvailableAt: string | undefined) {
  const [secondsLeft, setSecondsLeft] = useState(0)

  useEffect(() => {
    if (!resendAvailableAt) {
      setSecondsLeft(0)
      return
    }

    const tick = () => {
      const diff = new Date(resendAvailableAt).getTime() - Date.now()
      setSecondsLeft(Math.max(0, Math.ceil(diff / 1000)))
    }

    tick()
    const id = window.setInterval(tick, 500)
    return () => window.clearInterval(id)
  }, [resendAvailableAt])

  return secondsLeft
}