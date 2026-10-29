import { router } from 'expo-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, ScrollView, View } from 'react-native'

import { Chip, Input, Screen, Text } from '@/components/ui'
import {
  ageMonths,
  allergenOf,
  canOffer,
  FOOD_KEYS,
  FOODS,
  fromMonths,
  type Group,
  GROUP_EMOJI,
  GROUP_TINT,
  GROUPS,
  REACTION_EMOJI,
  triedFoods,
  useBabyStore,
} from '@/features/baby'

type Filter = 'all' | 'new' | Group

export default function FoodsScreen() {
  const { t } = useTranslation()
  const baby = useBabyStore((state) => state.baby)
  const tastings = useBabyStore((state) => state.tastings)
  const [filter, setFilter] = useState<Filter>('all')
  const [search, setSearch] = useState('')
  const months = baby ? ageMonths(baby.birth) : 6
  const records = triedFoods(tastings)
  const query = search.trim().toLowerCase()
  const shown = FOOD_KEYS.filter((food) => {
    if (query) return t(`foods.${food}`).toLowerCase().includes(query)
    if (filter === 'new') return !records.has(food) && canOffer(food, Math.max(months, 6))
    return filter === 'all' || FOODS[food].group === filter
  })
  const filters: { value: Filter; label: string }[] = [
    { value: 'all', label: t('foodsTab.all') },
    { value: 'new', label: `✨ ${t('foodsTab.new')}` },
    ...GROUPS.map((group) => ({
      value: group,
      label: `${GROUP_EMOJI[group]} ${t(`groups.${group}`)}`,
    })),
  ]

  return (
    <Screen scroll contentClassName="gap-4 pb-8">
      <Text variant="h1">{t('foodsTab.title')}</Text>
      <Input
        placeholder={t('foodsTab.search')}
        value={search}
        onChangeText={setSearch}
        returnKeyType="search"
        testID="food-search"
      />
      {!query && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="grow-0"
          contentContainerClassName="gap-2"
        >
          {filters.map((item) => (
            <Chip
              key={item.value}
              label={item.label}
              selected={filter === item.value}
              onPress={() => setFilter(item.value)}
            />
          ))}
        </ScrollView>
      )}
      <View className="gap-2">
        {shown.map((food) => {
          const record = records.get(food)
          const allergen = allergenOf(food)
          return (
            <Pressable
              key={food}
              accessibilityRole="button"
              onPress={() => router.push({ pathname: '/food', params: { key: food } })}
              testID={`food-${food}`}
              className="flex-row items-center gap-3 rounded-2xl border border-border bg-card p-3 active:opacity-70"
            >
              <View
                className={`size-12 items-center justify-center rounded-2xl ${GROUP_TINT[FOODS[food].group]}`}
              >
                <Text className="text-2xl">{FOODS[food].emoji}</Text>
                {record ? (
                  <View className="absolute -bottom-1 -right-1 size-5 items-center justify-center rounded-full bg-primary">
                    <Text className="text-[10px] text-primary-foreground">✓</Text>
                  </View>
                ) : null}
              </View>
              <View className="flex-1 gap-0.5">
                <Text variant="label">{t(`foods.${food}`)}</Text>
                <Text variant="caption" tone="muted" numberOfLines={1}>
                  {fromMonths(food) > 6
                    ? t('foodsTab.from', { count: fromMonths(food) })
                    : allergen
                      ? `🧪 ${t(`allergens.${allergen}`)}`
                      : t(`groups.${FOODS[food].group}`)}
                </Text>
              </View>
              {record ? (
                <View className="items-end">
                  <Text className="text-xl">{REACTION_EMOJI[record.reaction]}</Text>
                  <Text variant="caption" tone="muted">
                    {t('foodsTab.times', { count: record.times })}
                  </Text>
                </View>
              ) : null}
            </Pressable>
          )
        })}
        {!shown.length && (
          <Text tone="muted" className="py-8 text-center">
            {t('foodsTab.empty')}
          </Text>
        )}
      </View>
    </Screen>
  )
}
