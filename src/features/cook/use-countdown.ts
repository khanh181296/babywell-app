import * as Haptics from 'expo-haptics'
import { useCallback, useEffect, useRef, useState } from 'react'

/** Wall-clock countdown (remount with a new `key` for a different duration), so it stays correct if the JS thread was busy or the app paused. */
export function useCountdown(totalSeconds: number, onDone?: () => void) {
  const [remaining, setRemaining] = useState(totalSeconds)
  const [running, setRunning] = useState(false)
  const endsAt = useRef(0)
  const onDoneRef = useRef(onDone)

  useEffect(() => {
    onDoneRef.current = onDone
  }, [onDone])

  useEffect(() => {
    if (!running) return
    const tick = () => {
      const left = Math.max(0, Math.round((endsAt.current - Date.now()) / 1000))
      setRemaining(left)
      if (left === 0) {
        setRunning(false)
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)
        onDoneRef.current?.()
      }
    }
    const interval = setInterval(tick, 250)
    return () => clearInterval(interval)
  }, [running])

  const start = useCallback(() => {
    endsAt.current = Date.now() + (remaining || totalSeconds) * 1000
    if (!remaining) setRemaining(totalSeconds)
    setRunning(true)
  }, [remaining, totalSeconds])

  const pause = useCallback(() => setRunning(false), [])
  const reset = useCallback(() => {
    setRunning(false)
    setRemaining(totalSeconds)
  }, [totalSeconds])

  return { remaining, running, start, pause, reset }
}

export const formatClock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
