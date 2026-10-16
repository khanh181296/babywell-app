import { useTranslation } from 'react-i18next'
import { View } from 'react-native'

import { SubScreen } from '@/components/layout/sub-screen'
import { Card, Checkbox, Divider, Switch, Text } from '@/components/ui'
import { useKitchenStore } from '@/features/kitchen'
import { DIET_TAGS } from '@/features/recipes'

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
      <Card className="flex-row items-center gap-3 px-4 py-3">
        <Text className="flex-1">🌶️ {t('diet.noSpicy')}</Text>
        <Switch value={noSpicy} onValueChange={setNoSpicy} accessibilityLabel={t('diet.noSpicy')} />
      </Card>
      <Text variant="caption" tone="muted">
        ☪️ {t('diet.halal')}
      </Text>
    </SubScreen>
  )
}
