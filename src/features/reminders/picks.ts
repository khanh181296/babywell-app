import { activeExclusions, useKitchenStore } from '@/features/kitchen'
import { builtInRecipes, filterRecipes, localize, type Meal, type Recipe } from '@/features/recipes'
import { i18n, type Language } from '@/lib/i18n'
import type { MealReminder } from '@/lib/reminders'
import { localDateKey } from '@/lib/utils'

const SLOTS: { meal: Extract<Meal, 'lunch' | 'dinner'>; hour: number; minute: number }[] = [
  { meal: 'lunch', hour: 10, minute: 30 },
  { meal: 'dinner', hour: 16, minute: 30 },
]

/** Same dish for a given day and meal, different from day to day */
export function pickForDay(options: Recipe[], date: Date, meal: Meal) {
  if (!options.length) return undefined
  let hash = 0
  for (const char of `${localDateKey(date)}-${meal}`) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return options[hash % options.length]
}

/**
 * Lunch and dinner nudges for the next `days` days, each suggesting a concrete
 * dish that respects the user's diet and family. Rebuilt on every app start so
 * the window keeps rolling forward.
 */
export function upcomingReminders(now = new Date(), days = 7): MealReminder[] {
  const state = useKitchenStore.getState()
  const filter = { vegetarian: state.vegetarian, ...activeExclusions(state) }
  const language = i18n.language as Language
  const reminders: MealReminder[] = []
  for (let offset = 0; offset < days; offset++) {
    for (const slot of SLOTS) {
      const date = new Date(now)
      date.setDate(now.getDate() + offset)
      date.setHours(slot.hour, slot.minute, 0, 0)
      if (date <= now) continue
      const recipe = pickForDay(
        filterRecipes({ ...filter, meal: slot.meal }, builtInRecipes()),
        date,
        slot.meal,
      )
      reminders.push({
        id: `meal-${localDateKey(date)}-${slot.meal}`,
        date,
        title: recipe
          ? i18n.t(`reminders.${slot.meal}Dish`, { name: localize(recipe.name, language) })
          : i18n.t(`reminders.${slot.meal}Title`),
        body: recipe
          ? i18n.t('reminders.dishBody', { minutes: recipe.minutes })
          : i18n.t(`reminders.${slot.meal}Body`),
        url: recipe ? `/recipe/${recipe.id}` : '/',
      })
    }
  }
  return reminders
}
