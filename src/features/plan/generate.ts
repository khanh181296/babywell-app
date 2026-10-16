import type { PlanDay } from '@/features/kitchen'
import { filterRecipes, MEALS, type RecipeFilter } from '@/features/recipes'
import { localDateKey } from '@/lib/utils'

export const dayKey = (date: Date) => localDateKey(date)

/**
 * A week of breakfast, lunch and dinner. Dishes are not repeated within the week
 * while there are alternatives for that meal.
 */
export function generatePlan(
  start: Date,
  filter: Omit<RecipeFilter, 'meal'>,
  days = 7,
  random: () => number = Math.random,
): PlanDay[] {
  const used = new Set<string>()
  const plan: PlanDay[] = []
  for (let offset = 0; offset < days; offset++) {
    const date = new Date(start)
    date.setDate(start.getDate() + offset)
    const day: PlanDay = { date: dayKey(date) }
    for (const meal of MEALS) {
      const options = filterRecipes({ ...filter, meal })
      const fresh = options.filter((recipe) => !used.has(recipe.id))
      const pool = fresh.length ? fresh : options
      const pick = pool[Math.floor(random() * pool.length)]
      if (pick) {
        day[meal] = pick.id
        used.add(pick.id)
      }
    }
    plan.push(day)
  }
  return plan
}

/** Ingredients of every planned dish, for the shopping list */
export function planRecipeIds(plan: PlanDay[]) {
  return plan.flatMap((day) =>
    MEALS.map((meal) => day[meal]).filter((id): id is string => Boolean(id)),
  )
}
