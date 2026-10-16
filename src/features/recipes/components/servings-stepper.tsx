import * as Haptics from 'expo-haptics'
import { Minus, Plus } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { Pressable, View } from 'react-native'

import { Icon, Text } from '@/components/ui'

type Props = { value: number; onChange: (value: number) => void; min?: number; max?: number }

export function ServingsStepper({ value, onChange, min = 1, max = 12 }: Props) {
  const { t } = useTranslation()
  const step = (delta: number) => {
    const next = Math.min(max, Math.max(min, value + delta))
    if (next === value) return
    void Haptics.selectionAsync()
    onChange(next)
  }
  return (
    <View className="flex-row items-center gap-1 rounded-full bg-secondary p-1">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="-1"
        disabled={value <= min}
        onPress={() => step(-1)}
        className="size-9 items-center justify-center rounded-full bg-card active:scale-90 disabled:opacity-40"
      >
        <Icon as={Minus} size={18} color="secondary-foreground" />
      </Pressable>
      <Text
        variant="label"
        className="min-w-20 text-center text-secondary-foreground"
        accessibilityLiveRegion="polite"
      >
        {t('common.servings', { count: value })}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="+1"
        disabled={value >= max}
        onPress={() => step(1)}
        className="size-9 items-center justify-center rounded-full bg-card active:scale-90 disabled:opacity-40"
      >
        <Icon as={Plus} size={18} color="secondary-foreground" />
      </Pressable>
    </View>
  )
}
