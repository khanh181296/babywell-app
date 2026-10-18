import { Redirect, Tabs } from 'expo-router'
import { useTranslation } from 'react-i18next'

import { FunTabBar } from '@/components/navigation/fun-tab-bar'
import { useKitchenStore } from '@/features/kitchen'

const TAB_EMOJI: Record<string, string> = {
  index: '🎡',
  plan: '📅',
  explore: '🧭',
  saved: '💖',
  settings: '⚙️',
}

export default function AppLayout() {
  const { t } = useTranslation()
  const onboarded = useKitchenStore((state) => state.onboarded)

  if (!onboarded) return <Redirect href="/welcome" />

  return (
    <Tabs
      tabBar={(props) => <FunTabBar {...props} emoji={TAB_EMOJI} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: t('tabs.today'), tabBarButtonTestID: 'tab-today' }}
      />
      <Tabs.Screen
        name="plan"
        options={{ title: t('tabs.plan'), tabBarButtonTestID: 'tab-plan' }}
      />
      <Tabs.Screen
        name="explore"
        options={{ title: t('tabs.explore'), tabBarButtonTestID: 'tab-explore' }}
      />
      <Tabs.Screen
        name="saved"
        options={{ title: t('tabs.saved'), tabBarButtonTestID: 'tab-saved' }}
      />
      <Tabs.Screen name="settings" options={{ title: t('tabs.settings') }} />
    </Tabs>
  )
}
