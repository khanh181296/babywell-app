import { builtInRecipes, filterRecipes, mealForHour, type Recipe } from '@/features/recipes'
import { localDateKey } from '@/lib/utils'

/** Same dish all day for a given meal, different every day */
export function dailyPick(date: Date): Recipe | undefined {
  const meal = mealForHour(date.getHours(), date.getMinutes())
  const options = filterRecipes({ meal }, builtInRecipes())
  const key = `${localDateKey(date)}-${meal}`
  let hash = 0
  for (const char of key) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return options[hash % options.length]
}
