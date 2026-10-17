import { router } from 'expo-router'
import { CloudSun, Crown, Flame, Salad, Scale, Users } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'

import { toast } from '@/components/feedback'
import { Card, Divider, Icon, ListItem, SegmentedControl, Switch, Text } from '@/components/ui'
import { useDailyTarget } from '@/features/health'
import { useKitchenStore } from '@/features/kitchen'
import { usePremium } from '@/features/premium'
import { type UnitSystem, useDisplayPrefs } from '@/features/recipes'
import { requestWeatherPermission } from '@/lib/weather'

export function FoodSection() {
  const { t } = useTranslation()
  const exclude = useKitchenStore((state) => state.exclude)
  const members = useKitchenStore((state) => state.members)
  const weatherEnabled = useKitchenStore((state) => state.weatherEnabled)
  const unitSystem = useDisplayPrefs((state) => state.unitSystem)
  const plus = usePremium((state) => state.plus)
  const daily = useDailyTarget()

  const toggleWeather = async (value: boolean) => {
    if (!value) return useKitchenStore.getState().setWeatherEnabled(false)
    const granted = await requestWeatherPermission()
    useKitchenStore.getState().setWeatherEnabled(granted)
    if (!granted) toast.info(t('settings.weatherDenied'))
  }

  return (
    <>
      <Card>
        <ListItem
          icon={Crown}
          title={t('settings.premium')}
          value={plus ? '💛' : '👑'}
          onPress={() => router.push('/premium')}
        />
      </Card>
      <Card>
        <ListItem
          icon={Flame}
          title={t('settings.body')}
          value={daily ? `${daily.toLocaleString()} kcal` : undefined}
          onPress={() => router.push('/body')}
        />
        <Divider className="ml-12" />
        <ListItem
          icon={Salad}
          title={t('settings.diet')}
          value={exclude.length ? String(exclude.length) : undefined}
          onPress={() => router.push('/diet')}
        />
        <Divider className="ml-12" />
        <ListItem
          icon={Users}
          title={t('settings.household')}
          value={members.length ? members.map((member) => member.emoji).join('') : undefined}
          onPress={() => router.push('/household')}
        />
        <Divider className="ml-12" />
        <View className="min-h-14 flex-row items-center gap-3 px-4 py-3">
          <Icon as={CloudSun} size={20} color="muted-foreground" />
          <View className="flex-1">
            <Text>{t('settings.weather')}</Text>
            <Text variant="caption" tone="muted">
              {t('settings.weatherHint')}
            </Text>
          </View>
          <Switch
            value={weatherEnabled}
            onValueChange={toggleWeather}
            accessibilityLabel={t('settings.weather')}
          />
        </View>
      </Card>
      <Card className="gap-3 p-4">
        <View className="flex-row items-center gap-3">
          <Icon as={Scale} size={20} color="muted-foreground" />
          <Text variant="label" tone="muted">
            {t('settings.units')}
          </Text>
        </View>
        <SegmentedControl<UnitSystem>
          options={[
            { value: 'metric', label: t('settings.unitsMetric') },
            { value: 'us', label: t('settings.unitsUs') },
          ]}
          value={unitSystem}
          onChange={(value) => useDisplayPrefs.getState().setUnitSystem(value)}
        />
      </Card>
    </>
  )
}
