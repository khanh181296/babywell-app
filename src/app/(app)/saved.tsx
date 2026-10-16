import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FlatList, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { EmptyState, SegmentedControl, Text } from '@/components/ui'
import { useKitchenStore } from '@/features/kitchen'
import { getRecipe, type Recipe, RecipeCard } from '@/features/recipes'

type Tab = 'favorites' | 'history'

export default function SavedScreen() {
  const { t } = useTranslation()
  const [tab, setTab] = useState<Tab>('favorites')
  const favorites = useKitchenStore((state) => state.favorites)
  const history = useKitchenStore((state) => state.history)

  const recipes = useMemo(() => {
    const ids = tab === 'favorites' ? favorites : history.map((entry) => entry.recipeId)
    return ids.map(getRecipe).filter((recipe): recipe is Recipe => Boolean(recipe))
  }, [tab, favorites, history])

  return (
    <SafeAreaView edges={['top', 'left', 'right']} className="flex-1 bg-background">
      <FlatList
        data={recipes}
        keyExtractor={(recipe) => recipe.id}
        contentContainerClassName="grow gap-3 pb-8"
        ListHeaderComponent={
          <View className="gap-4 px-5 pb-1 pt-2">
            <Text variant="h1">{t('saved.title')}</Text>
            <SegmentedControl
              options={[
                { value: 'favorites', label: `❤️ ${t('saved.favorites')}` },
                { value: 'history', label: `🍳 ${t('saved.history')}` },
              ]}
              value={tab}
              onChange={setTab}
            />
          </View>
        }
        renderItem={({ item }) => <RecipeCard recipe={item} className="mx-5" />}
        ListEmptyComponent={
          <EmptyState
            title={tab === 'favorites' ? '💛' : '🍳'}
            description={tab === 'favorites' ? t('saved.emptyFavorites') : t('saved.emptyHistory')}
          />
        }
      />
    </SafeAreaView>
  )
}
