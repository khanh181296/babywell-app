import { useTranslation } from 'react-i18next'
import { View } from 'react-native'

import { toast } from '@/components/feedback'
import { SubScreen } from '@/components/layout/sub-screen'
import { Button, Text } from '@/components/ui'
import { purchasePlus, restorePlus, usePremium } from '@/features/premium'

export default function PremiumScreen() {
  const { t } = useTranslation()
  const plus = usePremium((state) => state.plus)

  const buy = async () => {
    if (!(await purchasePlus())) toast.info(t('premium.comingSoon'))
  }
  const restore = async () => {
    if (!(await restorePlus())) toast.info(t('premium.comingSoon'))
  }

  return (
    <SubScreen title={t('premium.title')}>
      <View className="items-center gap-3 rounded-2xl bg-secondary p-8">
        <Text className="text-7xl">👑</Text>
        <Text variant="h1" className="text-center">
          {t('premium.title')}
        </Text>
        <Text tone="muted" className="text-center">
          {t('premium.subtitle')}
        </Text>
      </View>
      {(['noAds', 'unlimitedSpins', 'support'] as const).map((benefit, index) => (
        <View
          key={benefit}
          className="flex-row items-center gap-3 rounded-xl border border-border bg-card p-4"
        >
          <Text className="text-2xl">{['🚫', '🎡', '💛'][index]}</Text>
          <Text variant="h3" className="flex-1">
            {t(`premium.benefits.${benefit}`)}
          </Text>
        </View>
      ))}
      {plus ? (
        <Text variant="h3" className="text-center">
          {t('premium.active')}
        </Text>
      ) : (
        <>
          <Button size="lg" label={`👑 ${t('premium.buy')}`} onPress={buy} />
          <Button variant="ghost" label={t('premium.restore')} onPress={restore} />
        </>
      )}
    </SubScreen>
  )
}
