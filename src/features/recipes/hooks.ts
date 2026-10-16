import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'

import { useLanguage } from '@/lib/i18n'

import { convertUnit, formatAmount, getIngredient, localize, scaleAmount } from './catalog'
import { useDisplayPrefs } from './custom-store'
import type { Localized, RecipeIngredient } from './types'

/** Localize recipe text and format amounts in the current language */
export function useRecipeText() {
  const { t } = useTranslation()
  const { language } = useLanguage()

  const text = useCallback((value: Localized) => localize(value, language), [language])

  const duration = useCallback(
    (minutes: number) =>
      minutes < 60
        ? t('common.minutes', { count: minutes })
        : minutes % 60 === 0 && minutes >= 24 * 60
          ? `${Math.round(minutes / 60)} h`
          : t('common.hoursMinutes', { hours: Math.floor(minutes / 60), minutes: minutes % 60 }),
    [t],
  )

  const ingredientName = useCallback(
    (id: string) => {
      const ingredient = getIngredient(id)
      return ingredient ? localize(ingredient.name, language) : id
    },
    [language],
  )

  const unitSystem = useDisplayPrefs((state) => state.unitSystem)

  const amount = useCallback(
    (item: Pick<RecipeIngredient, 'amount' | 'unit'>, from = 1, to = 1) => {
      const converted = convertUnit(scaleAmount(item.amount, from, to), item.unit, unitSystem)
      const unit = t(`units.${converted.unit}`)
      if (converted.amount == null) return unit
      return [formatAmount(converted.amount), unit].filter(Boolean).join(' ')
    },
    [t, unitSystem],
  )

  return { language, text, duration, ingredientName, amount }
}
