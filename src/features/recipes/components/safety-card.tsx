import { ShieldCheck } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'

import { Icon, Text } from '@/components/ui'

import { type SafetyTip, safetyTips } from '../safety'
import type { Recipe } from '../types'

/** Tips that need extra care for children, older adults, pregnancy or illness */
const CAUTION = new Set<SafetyTip>(['rareBeef', 'softEgg', 'rawSprouts', 'leftoverRice'])

export function SafetyCard({ recipe }: { recipe: Recipe }) {
  const { t } = useTranslation()
  const tips = safetyTips(recipe)
  return (
    <View className="gap-2.5 rounded-xl border border-border bg-card p-4" testID="safety-card">
      <View className="flex-row items-center gap-2">
        <Icon as={ShieldCheck} size={20} color="primary" />
        <Text variant="h3">{t('safety.title')}</Text>
      </View>
      {tips.map((tip) => (
        <View key={tip} className="flex-row gap-2">
          <Text>{CAUTION.has(tip) ? '⚠️' : '•'}</Text>
          <Text variant={CAUTION.has(tip) ? 'label' : 'body'} className="flex-1 text-sm leading-5">
            {t(`safety.${tip}`)}
          </Text>
        </View>
      ))}
    </View>
  )
}
