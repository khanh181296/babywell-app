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
      <View className="flex-row flex-wrap justify-between gap-y-3">
        {shown.map((food) => {
          const record = records.get(food)
          const allergen = allergenOf(food)
          const later = fromMonths(food) > 6
          return (
            <Pressable
              key={food}
              accessibilityRole="button"
              onPress={() => router.push({ pathname: '/food', params: { key: food } })}
              testID={`food-${food}`}
              className={`w-[48.5%] items-center gap-1 rounded-3xl px-2 pb-3 pt-4 active:scale-95 ${GROUP_TINT[FOODS[food].group]}`}
            >
              <Text className={later ? 'text-5xl opacity-50' : 'text-5xl'}>
                {FOODS[food].emoji}
              </Text>
              {record ? (
                <View className="absolute right-2 top-2 flex-row items-center gap-0.5 rounded-full bg-white/80 px-1.5 py-0.5">
                  <Text className="text-xs">{REACTION_EMOJI[record.reaction]}</Text>
                  <Text variant="caption" className="text-primary">
                    ×{record.times}
                  </Text>
                </View>
              ) : null}
              <Text variant="label" className="text-center" numberOfLines={2}>
                {t(`foods.${food}`)}
              </Text>
              <View className="rounded-full bg-white/70 px-2 py-0.5">
                <Text
                  variant="caption"
                  numberOfLines={1}
                  className={later ? 'text-warning' : 'text-foreground/70'}
                >
                  {later
                    ? `⏳ ${t('foodsTab.from', { count: fromMonths(food) })}`
                    : allergen
                      ? `🧪 ${t(`allergens.${allergen}`)}`
                      : record
                        ? `✓ ${t('foodsTab.tried')}`
                        : `✨ ${t('foodsTab.new')}`}
                </Text>
              </View>
            </Pressable>
          )
        })}
        {!shown.length && (
          <Text tone="muted" className="w-full py-8 text-center">
            {t('foodsTab.empty')}
          </Text>
        )}
      </View>
    </Screen>
  )
}
