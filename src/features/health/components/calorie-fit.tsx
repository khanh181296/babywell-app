import { useTranslation } from 'react-i18next'

import { Text } from '@/components/ui'
import { estimateCalories, type Meal, type Recipe } from '@/features/recipes'

import { mealCalories, mealFit } from '../calc'
import { useDailyTarget } from '../store'

const FIT_EMOJI = { light: '🪶', fits: '✅', hearty: '🍖' } as const

/** One serving's kcal, compared with the user's budget for that meal when they set a profile */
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
  const budget = mealCalories(daily, meal)
  const fit = mealFit(kcal, budget)
  return (
    <Text variant="caption" tone="muted" testID="calorie-fit">
      🔥 {t('recipe.kcal', { count: kcal })} · {FIT_EMOJI[fit]}{' '}
      {t(`body.fit.${fit}`, { meal: t(`meals.${meal}`).toLowerCase(), budget })}
    </Text>
  )
}
