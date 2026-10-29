import { router } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { Pressable, View } from 'react-native'

import { Button, Screen, Text } from '@/components/ui'
import {
  ageMonths,
  ALLERGEN_FOOD,
  ALLERGENS,
  type AllergenStatus,
  allergenStatus,
  BowlBuddy,
  DottedHeader,
  FOODS,
  Plate,
  progress,
  stageOf,
  suggestions,
  triedFoods,
  useBabyStore,
} from '@/features/baby'
import { useScreenMusic } from '@/lib/sound'
import { useToday } from '@/lib/utils'

const STATUS_CLASS: Record<AllergenStatus, string> = {
  notYet: 'border-2 border-dashed border-lavender/50',
  regular: 'bg-mint/30',
  due: 'bg-butter/40',
  reaction: 'bg-berry/25',
}

const STATUS_TEXT: Record<AllergenStatus, string> = {
  notYet: 'text-muted-foreground',
  regular: 'text-success',
  due: 'text-warning',
  reaction: 'text-destructive',
}

/** Pill colours under the plate */
const PILLS = ['bg-peach/35', 'bg-butter/45', 'bg-sky/35'] as const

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

  const plateFoods = picks.map((food) => ({
    key: food,
    emoji: FOODS[food].emoji,
    label: t(`foods.${food}`),
  }))

  return (
    <Screen scroll contentClassName="gap-5 pb-8">
      <DottedHeader>
        <BowlBuddy size={96} happy={solids} pokeable label={t('today.poke')} />
        <Pressable
          accessibilityRole="button"
          accessibilityHint={t('baby.titleEdit')}
          onPress={() => router.push('/baby')}
          className="flex-1 gap-1 active:opacity-80"
        >
          <Text variant="h2">{baby.name || t('today.baby')}</Text>
          <Text className="text-foreground/80">{t('today.age', { count: months })}</Text>
          <View className="mt-1 self-start rounded-full bg-white/70 px-3 py-1">
            <Text variant="label" className="text-primary">
              {t(`stages.${stage}.title`)}
            </Text>
          </View>
        </Pressable>
      </DottedHeader>

      <View className="flex-row gap-3 rounded-3xl bg-lavender/20 p-4">
        <Text className="text-2xl">💡</Text>
        <View className="flex-1 gap-1">
          <Text variant="h3">{t('today.tip')}</Text>
          <Text className="text-foreground/80">{t(`stages.${stage}.tip`)}</Text>
        </View>
      </View>

      {solids && (
        <>
          <View className="items-center gap-3 rounded-3xl bg-mint/25 px-4 pb-5 pt-4">
            <Text variant="h3" className="self-start">
              🍽️ {t('today.tryToday')}
            </Text>
            <Plate
              foods={plateFoods}
              size={230}
              onPick={(food) => router.push({ pathname: '/food', params: { key: food } })}
            />
            <View className="flex-row flex-wrap justify-center gap-2">
              {plateFoods.map((food, index) => (
                <View
                  key={food.key}
                  className={`rounded-full px-3 py-1 ${PILLS[index % PILLS.length]}`}
                >
                  <Text variant="label">
                    {food.emoji} {food.label}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          <View className="gap-2 rounded-3xl bg-butter/30 p-4">
            <View className="flex-row items-center justify-between">
              <Text variant="h3">🥄 {t('today.firstFoods')}</Text>
              <Text variant="label" className="text-primary">
                {done.tried}/{done.total}
              </Text>
            </View>
            <View className="h-3 overflow-hidden rounded-full bg-white/70">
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
                    className="size-9 items-center justify-center rounded-full border-2 border-white bg-white/80"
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
            <Text variant="h3">🧪 {t('today.allergens')}</Text>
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
                  className={`w-[31%] items-center gap-0.5 rounded-2xl p-2 active:scale-95 ${STATUS_CLASS[status[allergen]]}`}
                >
                  <Text className="text-2xl">{FOODS[ALLERGEN_FOOD[allergen]].emoji}</Text>
                  <Text variant="caption" className="text-center" numberOfLines={1}>
                    {t(`allergens.${allergen}`)}
                  </Text>
                  <Text
                    variant="caption"
                    className={STATUS_TEXT[status[allergen]]}
                    numberOfLines={1}
                  >
                    {t(`allergenStatus.${status[allergen]}`)}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        </>
      )}

      <View className="gap-1 rounded-3xl bg-berry/15 p-4">
        <Text variant="h3">🚫 {t('today.neverTitle')}</Text>
        <Text className="text-foreground/80">{t('today.neverList')}</Text>
      </View>

      <Text variant="caption" tone="muted" className="text-center">
        {t('legalNote')}
      </Text>
    </Screen>
  )
}
