import { View } from 'react-native'

import { cn } from '@/lib/utils'

import type { FitLevel } from '../calc'

const FILL: Record<FitLevel, string> = {
  light: 'bg-sky-400',
  fits: 'bg-emerald-500',
  hearty: 'bg-amber-500',
}

/** Rounded progress bar of kcal against a budget; the fill caps at the end */
export function KcalBar({
  value,
  budget,
  level,
  className,
}: {
  value: number
  budget: number
  level: FitLevel
  className?: string
}) {
  const ratio = Math.min(value / budget, 1)
  return (
    <View className={cn('h-2.5 overflow-hidden rounded-full bg-muted', className)}>
      <View
        className={cn('h-full rounded-full', FILL[level])}
        style={{ width: `${ratio * 100}%` }}
      />
    </View>
  )
}
