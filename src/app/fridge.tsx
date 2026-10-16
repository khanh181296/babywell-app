import * as Haptics from 'expo-haptics'
import { router } from 'expo-router'
import { ArrowLeft, Search } from 'lucide-react-native'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, ScrollView, TextInput, View } from 'react-native'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'

import { Button, Icon, Text } from '@/components/ui'
import { activeExclusions, useKitchenStore } from '@/features/kitchen'
import {
  filterRecipes,
  fridgeIngredients,
  type IngredientGroup,
  matchFridge,
  RecipeCard,
  useRecipeText,
} from '@/features/recipes'
import { analytics } from '@/lib/analytics'
import { useThemeColors } from '@/lib/theme'
import { cn } from '@/lib/utils'

const GROUPS: { group: IngredientGroup; emoji: string }[] = [
  { group: 'protein', emoji: '🥩' },
  { group: 'vegetable', emoji: '🥕' },
  { group: 'staple', emoji: '🍚' },
  { group: 'dairy', emoji: '🧀' },
]

export default function FridgeScreen() {
  const { t } = useTranslation()
  const { colors } = useThemeColors()
  const insets = useSafeAreaInsets()
  const { ingredientName } = useRecipeText()
  const fridge = useKitchenStore((state) => state.fridge)
  const urgent = useKitchenStore((state) => state.urgent)
  const { toggleFridge, toggleUrgent, clearFridge } = useKitchenStore.getState()
  const [query, setQuery] = useState('')
  const [showResults, setShowResults] = useState(false)

  const ingredients = useMemo(() => {
    const search = query.trim().toLowerCase()
    return fridgeIngredients()
      .filter(
        (item) =>
          !search || Object.values(item.name).some((name) => name?.toLowerCase().includes(search)),
      )
      .sort((a, b) => ingredientName(a.id).localeCompare(ingredientName(b.id)))
  }, [query, ingredientName])

  const matches = useMemo(() => {
    const allowed = filterRecipes(activeExclusions(useKitchenStore.getState()))
    return matchFridge(fridge, allowed, urgent).slice(0, 30)
  }, [fridge, urgent])

  const back = () => (showResults ? setShowResults(false) : router.back())

  return (
    <SafeAreaView edges={['top', 'left', 'right']} className="flex-1 bg-background">
      <View className="flex-row items-center gap-3 px-4 pt-2">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('common.back')}
          onPress={back}
          className="size-11 items-center justify-center rounded-full bg-muted active:scale-90"
        >
          <Icon as={ArrowLeft} size={22} color="foreground" />
        </Pressable>
        <Text variant="h2" className="flex-1">
          🧊 {showResults ? t('fridge.resultsTitle') : t('fridge.title')}
        </Text>
      </View>

      {showResults ? (
        <ScrollView contentContainerClassName="gap-3 px-5 pb-10 pt-4">
          {matches.length ? (
            matches.map(({ recipe, missing, usesUrgent }) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                note={[
                  usesUrgent
                    ? t('fridge.usesUp', {
                        items: recipe.ingredients
                          .map((item) => item.id)
                          .filter(
                            (id, index, all) => urgent.includes(id) && all.indexOf(id) === index,
                          )
                          .map(ingredientName)
                          .join(', '),
                      })
                    : null,
                  missing.length
                    ? t('fridge.missing', { items: missing.map(ingredientName).join(', ') })
                    : `✅ ${t('fridge.readyToCook')}`,
                ]
                  .filter(Boolean)
                  .join('\n')}
              />
            ))
          ) : (
            <View className="items-center gap-2 rounded-xl bg-muted p-6">
              <Text className="text-4xl">🥲</Text>
              <Text tone="muted" className="text-center">
                {t('fridge.noResults')}
              </Text>
            </View>
          )}
        </ScrollView>
      ) : (
        <>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
            contentContainerClassName="gap-5 px-5 pt-3"
          >
            <Text tone="muted">{t('fridge.subtitle')}</Text>
            <Text variant="caption" tone="muted">
              {t('fridge.urgentHint')}
            </Text>
            <View className="h-12 flex-row items-center gap-2 rounded-full border border-input bg-card px-4">
              <Icon as={Search} size={18} color="muted-foreground" />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder={t('fridge.search')}
                placeholderTextColor={colors['muted-foreground']}
                className="flex-1 font-nunito text-base text-foreground"
                accessibilityLabel={t('fridge.search')}
              />
            </View>
            {GROUPS.map(({ group, emoji }) => {
              const items = ingredients.filter((item) => item.group === group)
              if (!items.length) return null
              return (
                <View key={group} className="gap-2">
                  <Text variant="h3">
                    {emoji} {t(`fridge.groups.${group}`)}
                  </Text>
                  <View className="flex-row flex-wrap gap-2">
                    {items.map((item) => {
                      const selected = fridge.includes(item.id)
                      const soon = urgent.includes(item.id)
                      return (
                        <Pressable
                          key={item.id}
                          accessibilityRole="checkbox"
                          accessibilityState={{ checked: selected }}
                          onPress={() => {
                            void Haptics.selectionAsync()
                            toggleFridge(item.id)
                          }}
                          onLongPress={() => {
                            void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
                            toggleUrgent(item.id)
                          }}
                          className={cn(
                            'rounded-full border px-4 py-2 active:scale-95',
                            selected ? 'border-primary bg-primary' : 'border-border bg-card',
                          )}
                        >
                          <Text
                            variant="label"
                            className={selected ? 'text-primary-foreground' : 'text-foreground'}
                          >
                            {soon ? '⏰ ' : selected ? '✓ ' : ''}
                            {ingredientName(item.id)}
                          </Text>
                        </Pressable>
                      )
                    })}
                  </View>
                </View>
              )
            })}
          </ScrollView>

          <View
            className="absolute inset-x-0 bottom-0 flex-row items-center gap-3 border-t border-border bg-background px-5 pt-3"
            style={{ paddingBottom: insets.bottom + 12 }}
          >
            {fridge.length > 0 && (
              <Button variant="ghost" label={t('common.clear')} onPress={clearFridge} />
            )}
            <Button
              size="lg"
              className="flex-1"
              disabled={!fridge.length}
              label={
                fridge.length
                  ? `${t('fridge.find')} · ${t('fridge.selected', { count: fridge.length })}`
                  : t('fridge.pickPrompt')
              }
              onPress={() => {
                analytics.track({ name: 'fridge_search', count: fridge.length })
                setShowResults(true)
              }}
              testID="fridge-find"
            />
          </View>
        </>
      )}
    </SafeAreaView>
  )
}
