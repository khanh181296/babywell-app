import { Redirect, Tabs } from 'expo-router'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'

import { BRAND } from '@/brand'
import { BabyTabBar } from '@/components/navigation/baby-tab-bar'
import { appReminders, useAppStore } from '@/features/app'
import { useBabyStore } from '@/features/baby'
import { scheduleReminders } from '@/lib/reminders'

/** Keeps the food-of-the-day reminders in step with what the baby has tried */
function useReminderSync() {
  useEffect(
    () =>
      useBabyStore.subscribe((state, previous) => {
        if (state.tastings === previous.tastings || !useAppStore.getState().remindersEnabled) return
        void scheduleReminders(appReminders())
      }),
    [],
  )
}

export default function AppLayout() {
  const { t } = useTranslation()
  const onboarded = useAppStore((state) => state.onboarded)
  useReminderSync()

  if (!onboarded) return <Redirect href="/welcome" />

  return (
    <Tabs
      tabBar={(props) => <BabyTabBar {...props} emoji={BRAND.tabEmoji} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: t('tabs.home'), tabBarButtonTestID: 'tab-home' }}
      />
      <Tabs.Screen name="foods" options={{ title: t('tabs.foods') }} />
      <Tabs.Screen name="journal" options={{ title: t('tabs.journal') }} />
      <Tabs.Screen name="settings" options={{ title: t('tabs.settings') }} />
    </Tabs>
  )
}
