import { Search } from 'lucide-react-native'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FlatList, ScrollView, TextInput, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { EmptyState, Icon, Text } from '@/components/ui'
import {
  Chip,
  type Cuisine,
  CUISINE_STYLE,
  CUISINES,
  filterRecipes,
  type Meal,
  MEALS,
  RecipeCard,
} from '@/features/recipes'
import { AdBanner } from '@/lib/ads'
import { useThemeColors } from '@/lib/theme'

export default function ExploreScreen() {
  const { t } = useTranslation()
  const { colors } = useThemeColors()
  const [query, setQuery] = useState('')
  const [cuisine, setCuisine] = useState<Cuisine | null>(null)
  const [meal, setMeal] = useState<Meal | null>(null)

  const recipes = useMemo(
    () =>
      filterRecipes({
        query,
        cuisines: cuisine ? [cuisine] : undefined,
        meal: meal ?? undefined,
      }),
    [query, cuisine, meal],
  )

  return (
    <SafeAreaView edges={['top', 'left', 'right']} className="flex-1 bg-background">
      <FlatList
        data={recipes}
        keyExtractor={(recipe) => recipe.id}
        contentContainerClassName="gap-3 pb-8"
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View className="gap-4 pb-1 pt-2">
            <View className="px-5">
              <Text variant="h1">{t('explore.title')}</Text>
              <Text tone="muted">{t('explore.count', { count: recipes.length })}</Text>
            </View>
            <View className="mx-5 h-12 flex-row items-center gap-2 rounded-full border border-input bg-card px-4">
              <Icon as={Search} size={18} color="muted-foreground" />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder={t('explore.search')}
                placeholderTextColor={colors['muted-foreground']}
                className="flex-1 font-nunito text-base text-foreground"
                returnKeyType="search"
                accessibilityLabel={t('explore.search')}
                testID="explore-search"
              />
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerClassName="gap-2 px-5"
            >
              <Chip
                label={t('cuisines.all')}
                emoji="🌏"
                selected={!cuisine}
                onPress={() => setCuisine(null)}
              />
              {CUISINES.map((item) => (
                <Chip
                  key={item}
                  label={t(`cuisines.${item}`)}
                  emoji={CUISINE_STYLE[item].flag}
                  selected={cuisine === item}
                  onPress={() => setCuisine(cuisine === item ? null : item)}
                />
              ))}
            </ScrollView>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerClassName="gap-2 px-5"
            >
              {MEALS.map((item) => (
                <Chip
                  key={item}
                  label={t(`meals.${item}`)}
                  selected={meal === item}
                  onPress={() => setMeal(meal === item ? null : item)}
                />
              ))}
            </ScrollView>
          </View>
        }
        renderItem={({ item }) => <RecipeCard recipe={item} className="mx-5" />}
        ListEmptyComponent={<EmptyState title={t('explore.empty')} />}
        ListFooterComponent={<AdBanner />}
      />
    </SafeAreaView>
  )
}
