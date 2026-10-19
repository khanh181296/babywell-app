import { activeExclusions, useKitchenStore } from '@/features/kitchen'
import { builtInRecipes, filterRecipes, mealForHour, type Recipe } from '@/features/recipes'
import { pickForDay } from '@/features/reminders'

/** Same dish all day for a given meal, different every day, respecting the user's diet */
export function dailyPick(date: Date): Recipe | undefined {
  const meal = mealForHour(date.getHours(), date.getMinutes())
  const state = useKitchenStore.getState()
  const filter = { vegetarian: state.vegetarian, ...activeExclusions(state), meal }
  const options = filterRecipes(filter, builtInRecipes())
  return pickForDay(
    options.length ? options : filterRecipes({ meal }, builtInRecipes()),
    date,
    meal,
  )
}
