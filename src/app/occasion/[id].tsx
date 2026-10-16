import { router, useLocalSearchParams } from 'expo-router'
import { ArrowLeft } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { Pressable, ScrollView, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { Icon, Text } from '@/components/ui'
import { getOccasion } from '@/features/occasions'
import { filterRecipes, RecipeCard } from '@/features/recipes'

export default function OccasionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { t } = useTranslation()
  const occasion = getOccasion(id)
  if (!occasion) return null
  const recipes = filterRecipes({ ids: occasion.recipeIds, exclude: occasion.exclude })

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-row items-center gap-3 px-4 pt-2">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('common.back')}
          onPress={() => router.back()}
          className="size-11 items-center justify-center rounded-full bg-muted active:scale-90"
        >
          <Icon as={ArrowLeft} size={22} color="foreground" />
        </Pressable>
      </View>
      <ScrollView contentContainerClassName="gap-3 px-5 pb-10 pt-2">
        <Text className="text-6xl">{occasion.emoji}</Text>
        <Text variant="h1">{t(`occasions.${occasion.id}.title`)}</Text>
        <Text tone="muted">{t(`occasions.${occasion.id}.subtitle`)}</Text>
        {recipes.map((recipe) => (
          <RecipeCard key={recipe.id} recipe={recipe} />
        ))}
      </ScrollView>
    </SafeAreaView>
  )
}
