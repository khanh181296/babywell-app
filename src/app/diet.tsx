import { useTranslation } from 'react-i18next'
import { Pressable, View } from 'react-native'

import { SubScreen } from '@/components/layout/sub-screen'
import { Card, Checkbox, Divider, Switch, Text } from '@/components/ui'
import { useKitchenStore } from '@/features/kitchen'
import { Chip, DIET_TAGS, getRecipe, useRecipeText } from '@/features/recipes'

const TAG_EMOJI = {
  pork: '🐷',
  beef: '🐮',
  poultry: '🐔',
  seafood: '🐟',
  egg: '🥚',
  dairy: '🥛',
  peanut: '🥜',
  gluten: '🌾',
  alcohol: '🍷',
} as const

export default function DietScreen() {
  const { t } = useTranslation()
  const exclude = useKitchenStore((state) => state.exclude)
  const noSpicy = useKitchenStore((state) => state.noSpicy)
  const disliked = useKitchenStore((state) => state.disliked)
  const { text } = useRecipeText()
  const { toggleExclude, setNoSpicy } = useKitchenStore.getState()

  return (
    <SubScreen title={t('diet.title')} subtitle={t('diet.hint')}>
      <Card>
        {DIET_TAGS.map((tag, index) => (
          <View key={tag}>
            {index > 0 && <Divider />}
            <Checkbox
              className="px-4 py-3.5"
              checked={exclude.includes(tag)}
              onChange={() => toggleExclude(tag)}
              label={`${TAG_EMOJI[tag]}  ${t(`diet.tags.${tag}`)}`}
            />
          </View>
        ))}
      </Card>
      <Card>
        <Pressable
          accessibilityRole="switch"
          accessibilityState={{ checked: noSpicy }}
          onPress={() => setNoSpicy(!noSpicy)}
          className="flex-row items-center gap-3 px-4 py-3 active:opacity-70"
        >
          <Text className="flex-1">🌶️ {t('diet.noSpicy')}</Text>
          <Switch
            value={noSpicy}
            onValueChange={setNoSpicy}
            accessibilityLabel={t('diet.noSpicy')}
          />
        </Pressable>
      </Card>
      <Text variant="caption" tone="muted">
        ☪️ {t('diet.halal')}
      </Text>
      {disliked.length > 0 && (
        <View className="gap-2">
          <Text variant="h3">👎 {t('diet.hiddenTitle')}</Text>
          <Text variant="caption" tone="muted">
            {t('diet.hiddenHint')}
          </Text>
          <View className="flex-row flex-wrap gap-2">
            {disliked.map((id) => {
              const recipe = getRecipe(id)
              if (!recipe) return null
              return (
                <Chip
                  key={id}
                  emoji={recipe.emoji}
                  label={text(recipe.name)}
                  onPress={() => useKitchenStore.getState().toggleDisliked(id)}
                />
              )
            })}
          </View>
        </View>
      )}
    </SubScreen>
  )
}
