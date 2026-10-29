import { router } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { Pressable, View } from 'react-native'

import { Float } from '@/components/motion'
import { Button, Screen, Text } from '@/components/ui'
import {
  ageMonths,
  ALLERGEN_FOOD,
  ALLERGENS,
  type AllergenStatus,
  allergenStatus,
  BowlBuddy,
  FOODS,
  GROUP_TINT,
  progress,
  stageOf,
  suggestions,
  triedFoods,
  useBabyStore,
} from '@/features/baby'
import { useScreenMusic } from '@/lib/sound'
import { useToday } from '@/lib/utils'

const STATUS_CLASS: Record<AllergenStatus, string> = {
  notYet: 'border border-dashed border-border',
  regular: 'bg-secondary',
  due: 'bg-warning/20',
  reaction: 'bg-destructive/15',
}

const STATUS_MARK: Record<AllergenStatus, string> = {
  notYet: '',
  regular: '✓',
  due: '↻',
  reaction: '!',
}

export default function TodayScreen() {
  const { t } = useTranslation()
  useToday()
  const baby = useBabyStore((state) => state.baby)
  const tastings = useBabyStore((state) => state.tastings)
  useScreenMusic('playtime')

  if (!baby) {
    return (
      <Screen scroll contentClassName="flex-grow items-center justify-center gap-4">
        <BowlBuddy size={150} happy pokeable label={t('today.poke')} />
        <Text variant="h1" className="text-center">
          {t('today.welcomeTitle')}
        </Text>
        <Text tone="muted" className="text-center">
          {t('today.welcomeHint')}
        </Text>
        <Button
          label={t('today.addBaby')}
          onPress={() => router.push('/baby')}
          className="w-full"
          testID="add-baby"
        />
      </Screen>
    )
  }

  const now = new Date()
  const months = ageMonths(baby.birth, now)
  const stage = stageOf(months)
  const picks = suggestions(tastings, months, now)
  const done = progress(tastings, months)
  const status = allergenStatus(tastings, now)
  const solids = months >= 6
  /** Foods tried, newest first, shown as stickers */
  const stickers = [...triedFoods(tastings).entries()]
    .sort(([, a], [, b]) => b.first - a.first)
    .slice(0, 14)

  return (
    <Screen scroll contentClassName="gap-5 pb-8">
      <View className="flex-row items-center gap-3 overflow-hidden rounded-3xl bg-primary p-4">
        <BowlBuddy size={96} happy={solids} pokeable label={t('today.poke')} />
        <Pressable
          accessibilityRole="button"
          accessibilityHint={t('baby.titleEdit')}
          onPress={() => router.push('/baby')}
          className="flex-1 gap-1 active:opacity-80"
        >
          <Text variant="h2" tone="inverse">
            {baby.name || t('today.baby')}
          </Text>
          <Text tone="inverse" className="opacity-90">
            {t('today.age', { count: months })}
          </Text>
          <View className="mt-1 self-start rounded-full bg-white/25 px-3 py-1">
            <Text variant="label" tone="inverse">
              {t(`stages.${stage}.title`)}
            </Text>
          </View>
        </Pressable>
      </View>

      <View className="gap-1 rounded-3xl border border-border bg-card p-4">
        <Text variant="h3">💡 {t('today.tip')}</Text>
        <Text tone="muted">{t(`stages.${stage}.tip`)}</Text>
      </View>

      {solids && (
        <>
          <Text variant="h3">{t('today.tryToday')}</Text>
          <View className="flex-row gap-3">
            {picks.map((food, index) => (
              <Pressable
                key={food}
                accessibilityRole="button"
                onPress={() => router.push({ pathname: '/food', params: { key: food } })}
                testID={`try-${food}`}
                className={`flex-1 items-center gap-1 rounded-3xl p-3 active:scale-95 ${GROUP_TINT[FOODS[food].group]}`}
              >
                <Float distance={3 + index}>
                  <Text className="text-center text-4xl">{FOODS[food].emoji}</Text>
                </Float>
                <Text variant="label" className="text-center" numberOfLines={2}>
                  {t(`foods.${food}`)}
                </Text>
              </Pressable>
            ))}
          </View>

          <View className="gap-2 rounded-3xl border border-border bg-card p-4">
            <View className="flex-row items-center justify-between">
              <Text variant="h3">🥄 {t('today.firstFoods')}</Text>
              <Text variant="label" tone="primary">
                {done.tried}/{done.total}
              </Text>
            </View>
            <View className="h-3 overflow-hidden rounded-full bg-muted">
              <View
                className="h-full rounded-full bg-primary"
                style={{ width: `${(done.tried / Math.max(1, done.total)) * 100}%` }}
              />
            </View>
            {stickers.length ? (
              <View className="flex-row flex-wrap gap-1.5 pt-1">
                {stickers.map(([food]) => (
                  <View
                    key={food}
                    className={`size-9 items-center justify-center rounded-full ${GROUP_TINT[FOODS[food].group]}`}
                  >
                    <Text className="text-lg">{FOODS[food].emoji}</Text>
                  </View>
                ))}
              </View>
            ) : (
              <Text variant="caption" tone="muted">
                {t('today.noStickers')}
              </Text>
            )}
          </View>

          <View className="gap-2">
            <Text variant="h3">{t('today.allergens')}</Text>
            <Text variant="caption" tone="muted">
              {t('today.allergensHint')}
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {ALLERGENS.map((allergen) => (
                <Pressable
                  key={allergen}
                  accessibilityRole="button"
                  accessibilityLabel={`${t(`allergens.${allergen}`)}: ${t(`allergenStatus.${status[allergen]}`)}`}
                  onPress={() =>
                    router.push({ pathname: '/food', params: { key: ALLERGEN_FOOD[allergen] } })
                  }
                  className={`w-[31%] items-center gap-0.5 rounded-2xl p-2 active:opacity-70 ${STATUS_CLASS[status[allergen]]}`}
                >
                  <Text className="text-2xl">{FOODS[ALLERGEN_FOOD[allergen]].emoji}</Text>
                  <Text variant="caption" className="text-center" numberOfLines={1}>
                    {t(`allergens.${allergen}`)} {STATUS_MARK[status[allergen]]}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        </>
      )}

      <View className="gap-1 rounded-3xl bg-destructive/10 p-4">
        <Text variant="h3">🚫 {t('today.neverTitle')}</Text>
        <Text tone="muted">{t('today.neverList')}</Text>
      </View>

      <Text variant="caption" tone="muted" className="text-center">
        {t('legalNote')}
      </Text>
    </Screen>
  )
}
