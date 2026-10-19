import { useTranslation } from 'react-i18next'
import { View } from 'react-native'

import { BRAND } from '@/brand'
import { Float } from '@/components/motion'
import { Screen, Text } from '@/components/ui'

/** Placeholder home: each app replaces this screen with its main feature */
export default function HomeScreen() {
  const { t } = useTranslation()
  return (
    <Screen scroll contentClassName="gap-4">
      <Text variant="h1">{t('home.title')}</Text>
      <View className="items-center gap-3 rounded-3xl bg-secondary p-8">
        <Float>
          <Text className="text-7xl">{BRAND.emoji}</Text>
        </Float>
        <Text variant="h2" className="text-center">
          {BRAND.name}
        </Text>
        <Text tone="muted" className="text-center">
          {t('home.hint', { app: BRAND.name })}
        </Text>
      </View>
    </Screen>
  )
}
