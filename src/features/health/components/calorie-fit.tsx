import { router } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { Pressable, View } from 'react-native'

import { Text } from '@/components/ui'
import { estimateCalories, type Meal, type Recipe } from '@/features/recipes'

import { type FitLevel, mealCalories, mealFit } from '../calc'
import { useDailyTarget } from '../store'
import { KcalBar } from './kcal-bar'

export const FIT_EMOJI: Record<FitLevel, string> = { light: '🪶', fits: '✅', hearty: '🍖' }

/** The meal this dish suits best for the user's budget, preferring the one it fits */
function bestMeal(recipe: Recipe, kcal: number, daily: number, preferred?: Meal): Meal {
  const meals = recipe.meals.length ? recipe.meals : (['lunch'] as Meal[])
  if (preferred && meals.includes(preferred)) return preferred
  return (
    meals.find((meal) => mealFit(kcal, mealCalories(daily, meal)) === 'fits') ??
    [...meals].sort((a, b) => mealCalories(daily, b) - mealCalories(daily, a))[0]!
  )
}

/** One line under a dish: kcal per serving and how it fits the chosen meal */
export function CalorieFit({ recipe, meal }: { recipe: Recipe; meal: Meal }) {
  const { t } = useTranslation()
  const daily = useDailyTarget()
  const kcal = estimateCalories(recipe)
  if (!kcal) return null
  if (!daily)
    return (
      <Text variant="caption" tone="muted">
        🔥 {t('recipe.kcal', { count: kcal })}
      </Text>
    )
  const fit = mealFit(kcal, mealCalories(daily, meal))
  return (
    <Text variant="caption" tone="muted" testID="calorie-fit">
      🔥 {t('recipe.kcal', { count: kcal })} · {FIT_EMOJI[fit]} {t(`body.fitShort.${fit}`)}
    </Text>
  )
}

/** Recipe detail card: kcal per serving with a bar against the user's meal budget */
export function CalorieCard({ recipe, meal }: { recipe: Recipe; meal?: Meal }) {
  const { t } = useTranslation()
  const daily = useDailyTarget()
  const kcal = estimateCalories(recipe)
  if (!kcal) return null

  if (!daily)
    return (
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push('/body')}
        className="flex-row items-center gap-3 rounded-xl bg-card p-4 active:opacity-70"
      >
        <Text className="text-3xl">🔥</Text>
        <View className="flex-1 gap-0.5">
          <Text variant="h3">{t('recipe.kcal', { count: kcal })}</Text>
          <Text variant="caption" tone="primary">
            🎯 {t('body.shortcutSubtitle')} ›
          </Text>
          <Text variant="caption" tone="muted">
            {t('body.estimateNote')}
          </Text>
        </View>
      </Pressable>
    )

  const target = bestMeal(recipe, kcal, daily, meal)
  const budget = mealCalories(daily, target)
  const fit = mealFit(kcal, budget)
  return (
    <View className="gap-2.5 rounded-xl bg-card p-4" testID="calorie-card">
      <View className="flex-row items-center gap-3">
        <Text className="text-3xl">🔥</Text>
        <View className="flex-1">
          <Text variant="h3">{t('recipe.kcal', { count: kcal })}</Text>
          <Text variant="caption" tone="muted">
            {FIT_EMOJI[fit]}{' '}
            {t(`body.fit.${fit}`, { meal: t(`meals.${target}`).toLowerCase(), budget })}
          </Text>
        </View>
      </View>
      <KcalBar value={kcal} budget={budget} level={fit} />
      <Text variant="caption" tone="muted">
        {t('body.estimateNote')}
      </Text>
    </View>
  )
}
