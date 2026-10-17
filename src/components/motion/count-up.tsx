import { useEffect, useState } from 'react'

import { Text, type TextProps } from '@/components/ui'

/** Counts from 0 to `value` with an ease-out curve, then shows the formatted number */
export function CountUp({
  value,
  duration = 900,
  ...props
}: TextProps & { value: number; duration?: number }) {
  const [shown, setShown] = useState(0)
  useEffect(() => {
    let frame = 0
    const start = Date.now()
    const tick = () => {
      const p = Math.min(1, (Date.now() - start) / duration)
      setShown(Math.round(value * (1 - (1 - p) ** 3)))
      if (p < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [value, duration])
  return <Text {...props}>{shown.toLocaleString()}</Text>
}
