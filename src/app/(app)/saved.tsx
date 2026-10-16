import { router } from 'expo-router'
import { Plus } from 'lucide-react-native'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FlatList, ScrollView, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { Button, EmptyState, SegmentedControl, Text } from '@/components/ui'
import { computeBadges, currentStreak, useKitchenStore } from '@/features/kitchen'
import { getRecipe, type Recipe, RecipeCard, useCustomRecipes } from '@/features/recipes'
import { cn } from '@/lib/utils'

type Tab = 'favorites' | 'history' | 'mine'

export default function SavedScreen() {
  const { t } = useTranslation()
  const [tab, setTab] = useState<Tab>('favorites')
  const favorites = useKitchenStore((state) => state.favorites)
  const history = useKitchenStore((state) => state.history)
  const cookDays = useKitchenStore((state) => state.cookDays)
  const mine = useCustomRecipes((state) => state.recipes)

  const streak = currentStreak(cookDays)
  const badges = computeBadges(history, cookDays, streak)

  const recipes = useMemo(() => {
    if (tab === 'mine') return mine
    const ids = tab === 'favorites' ? favorites : history.map((entry) => entry.recipeId)
    return ids.map(getRecipe).filter((recipe): recipe is Recipe => Boolean(recipe))
  }, [tab, favorites, history, mine])

  const empty = {
    favorites: { emoji: '💛', text: t('saved.emptyFavorites') },
    history: { emoji: '🍳', text: t('saved.emptyHistory') },
    mine: { emoji: '📝', text: t('saved.addDish') },
  }[tab]

  return (
    <SafeAreaView edges={['top', 'left', 'right']} className="flex-1 bg-background">
      <FlatList
        data={recipes}
        keyExtractor={(recipe) => recipe.id}
        contentContainerClassName="grow gap-3 pb-8"
        ListHeaderComponent={
          <View className="gap-4 px-5 pb-1 pt-2">
            <Text variant="h1">{t('saved.title')}</Text>

            <View className="gap-3 rounded-2xl bg-secondary p-4">
              <Text variant="h3" className="text-secondary-foreground">
                {streak ? t('saved.streak', { count: streak }) : t('saved.streakNone')}
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerClassName="gap-3"
              >
                {badges.map((badge) => (
                  <View
                    key={badge.id}
                    accessible
                    accessibilityLabel={`${t(`saved.badges.${badge.id}`)}${badge.earned ? ' ✓' : ''}`}
                    className={cn('w-20 items-center gap-1', !badge.earned && 'opacity-35')}
                  >
                    <View className="size-14 items-center justify-center rounded-full bg-card">
                      <Text className="text-3xl">{badge.emoji}</Text>
                    </View>
                    <Text
                      variant="caption"
                      className="text-center text-secondary-foreground"
                      numberOfLines={2}
                    >
                      {t(`saved.badges.${badge.id}`)}
                    </Text>
                  </View>
                ))}
              </ScrollView>
            </View>

            <SegmentedControl
              options={[
                { value: 'favorites', label: '❤️' },
                { value: 'history', label: '🍳' },
                { value: 'mine', label: '📝' },
              ]}
              value={tab}
              onChange={setTab}
            />
            <Text variant="h3">
              {tab === 'favorites'
                ? t('saved.favorites')
                : tab === 'history'
                  ? t('saved.history')
                  : t('saved.myDishes')}
            </Text>
            {tab === 'mine' && (
              <Button
                icon={Plus}
                label={t('saved.addDish')}
                onPress={() => router.push('/recipe/new')}
                testID="add-dish"
              />
            )}
          </View>
        }
        renderItem={({ item }) => <RecipeCard recipe={item} className="mx-5" />}
        ListEmptyComponent={
          tab === 'mine' ? null : <EmptyState title={empty.emoji} description={empty.text} />
        }
      />
    </SafeAreaView>
  )
}
