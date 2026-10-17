import * as Haptics from 'expo-haptics'
import { Pressable } from 'react-native'

import { Text } from '@/components/ui'
import { playEffect } from '@/lib/sound'
import { cn } from '@/lib/utils'

type ChipProps = {
  label: string
  emoji?: string
  selected?: boolean
  onPress?: () => void
  className?: string
}

/** Rounded pill used for filters (cuisine, meal, diet) */
export function Chip({ label, emoji, selected, onPress, className }: ChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      hitSlop={4}
      onPress={() => {
        void Haptics.selectionAsync()
        playEffect('tap')
        onPress?.()
      }}
      className={cn(
        'h-10 flex-row items-center gap-1.5 rounded-full border px-4 active:scale-95',
        selected ? 'border-primary bg-primary' : 'border-border bg-card',
        className,
      )}
    >
      {emoji && <Text className="text-base">{emoji}</Text>}
      <Text
        variant="label"
        numberOfLines={1}
        className={selected ? 'text-primary-foreground' : 'text-foreground'}
      >
        {label}
      </Text>
    </Pressable>
  )
}
