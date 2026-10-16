import { ChefHat, Clock } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'

import { Icon, Text } from '@/components/ui'

import { useRecipeText } from '../hooks'
import type { Recipe } from '../types'

export function RecipeMeta({ recipe }: { recipe: Recipe }) {
  const { t } = useTranslation()
  const { duration } = useRecipeText()
  return (
    <View className="flex-row flex-wrap items-center gap-x-3 gap-y-1">
      <View className="flex-row items-center gap-1">
        <Icon as={Clock} size={14} color="muted-foreground" />
        <Text variant="caption" tone="muted">
          {duration(recipe.minutes)}
        </Text>
      </View>
      <View className="flex-row items-center gap-1">
        <Icon as={ChefHat} size={14} color="muted-foreground" />
        <Text variant="caption" tone="muted">
          {t(`difficulty.${recipe.difficulty}`)}
        </Text>
      </View>
      {recipe.spicy && <Text variant="caption">🌶️</Text>}
      {recipe.vegetarian && <Text variant="caption">🥬</Text>}
    </View>
  )
}
