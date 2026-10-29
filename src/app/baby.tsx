import { router } from 'expo-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { toast } from '@/components/feedback'
import { SubScreen } from '@/components/layout/sub-screen'
import { Button, DatePicker, Input, Text } from '@/components/ui'
import { appReminders, useAppStore } from '@/features/app'
import { ageMonths, BowlBuddy, dayKey, useBabyStore } from '@/features/baby'
import { analytics } from '@/lib/analytics'
import { scheduleReminders } from '@/lib/reminders'

/** Oldest baby the app is meant for, in years */
const MAX_AGE_YEARS = 3

const fromKey = (key: string) => {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(year!, month! - 1, day!)
}

/** The baby's nickname and birthday; only the age in months is used */
export default function BabyScreen() {
  const { t } = useTranslation()
  const insets = useSafeAreaInsets()
  const baby = useBabyStore((state) => state.baby)
  const today = new Date()
  const oldest = new Date(today.getFullYear() - MAX_AGE_YEARS, today.getMonth(), today.getDate())
  const [name, setName] = useState(baby?.name ?? '')
  const [birth, setBirth] = useState(() =>
    baby
      ? fromKey(baby.birth)
      : new Date(today.getFullYear(), today.getMonth() - 6, today.getDate()),
  )
  const months = ageMonths(dayKey(birth), today)

  const save = () => {
    if (birth > today || birth < oldest) {
      toast.error(t('baby.birthInvalid'))
      return
    }
    const isNew = !baby
    useBabyStore.getState().setBaby({ name, birth: dayKey(birth) })
    if (isNew) analytics.track({ name: 'baby_added', months })
    if (useAppStore.getState().remindersEnabled) void scheduleReminders(appReminders())
    toast.success(t('baby.saved'))
    router.back()
  }

  return (
    <SubScreen
      title={baby ? t('baby.titleEdit') : t('baby.titleNew')}
      footer={
        <View className="px-5 pt-2" style={{ paddingBottom: insets.bottom + 12 }}>
          <Button label={t('baby.save')} onPress={save} testID="save-baby" />
        </View>
      }
    >
      <View className="items-center">
        <BowlBuddy size={110} happy />
      </View>
      <Input
        label={t('baby.name')}
        placeholder={t('baby.namePlaceholder')}
        value={name}
        onChangeText={setName}
        maxLength={20}
        testID="baby-name"
      />
      <DatePicker label={t('baby.birth')} value={birth} onChange={setBirth} maximumDate={today} />
      <View className="rounded-2xl bg-secondary p-4">
        <Text variant="label" className="text-secondary-foreground">
          {t('today.age', { count: months })}
        </Text>
      </View>
      <Text variant="caption" tone="muted">
        {t('baby.privacy')}
      </Text>
    </SubScreen>
  )
}
