import { router } from 'expo-router'
import { CloudSun, Crown, Flame, Music, Salad, Scale, Users, Volume2 } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'

import { toast } from '@/components/feedback'
import { Card, Divider, Icon, ListItem, SegmentedControl, Switch, Text } from '@/components/ui'
import { useDailyTarget } from '@/features/health'
import { useKitchenStore } from '@/features/kitchen'
import { usePremium } from '@/features/premium'
import { type UnitSystem, useDisplayPrefs } from '@/features/recipes'
import { useSoundPrefs } from '@/lib/sound'
import { requestWeatherPermission, WEATHER_ATTRIBUTION } from '@/lib/weather'

export function FoodSection() {
  const { t, i18n } = useTranslation()
  const exclude = useKitchenStore((state) => state.exclude)
  const members = useKitchenStore((state) => state.members)
  const weatherEnabled = useKitchenStore((state) => state.weatherEnabled)
  const unitSystem = useDisplayPrefs((state) => state.unitSystem)
  const plus = usePremium((state) => state.plus)
  const daily = useDailyTarget()
  const music = useSoundPrefs((state) => state.music)
  const effects = useSoundPrefs((state) => state.effects)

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
          value={daily ? `${daily.toLocaleString(i18n.language)} kcal` : undefined}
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
            <Text variant="caption" tone="muted">
              {t('settings.weatherSource', { source: WEATHER_ATTRIBUTION })}
            </Text>
          </View>
          <Switch
            value={weatherEnabled}
            onValueChange={toggleWeather}
            accessibilityLabel={t('settings.weather')}
          />
        </View>
      </Card>
      <Card>
        <View className="min-h-14 flex-row items-center gap-3 px-4 py-3">
          <Icon as={Music} size={20} color="muted-foreground" />
          <View className="flex-1">
            <Text>{t('settings.music')}</Text>
            <Text variant="caption" tone="muted">
              {t('settings.musicHint')}
            </Text>
          </View>
          <Switch
            value={music}
            onValueChange={(value) => useSoundPrefs.getState().setMusic(value)}
            accessibilityLabel={t('settings.music')}
          />
        </View>
        <Divider className="ml-12" />
        <View className="min-h-14 flex-row items-center gap-3 px-4 py-3">
          <Icon as={Volume2} size={20} color="muted-foreground" />
          <Text className="flex-1">{t('settings.effects')}</Text>
          <Switch
            value={effects}
            onValueChange={(value) => useSoundPrefs.getState().setEffects(value)}
            accessibilityLabel={t('settings.effects')}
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
