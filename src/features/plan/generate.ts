import { mealCalories } from '@/features/health'
import type { PlanDay } from '@/features/kitchen'
import {
  estimateCalories,
  filterRecipes,
  type Meal,
  MEALS,
  type Recipe,
  type RecipeFilter,
} from '@/features/recipes'
import { localDateKey } from '@/lib/utils'

export const dayKey = (date: Date) => localDateKey(date)

/** Keeps the dishes whose kcal sit closest to the meal budget, leaving a few to choose from */
function nearBudget(pool: Recipe[], budget: number) {
  const distance = (recipe: Recipe) => Math.abs((estimateCalories(recipe) ?? budget) - budget)
  const keep = Math.max(3, Math.ceil(pool.length / 3))
  return [...pool].sort((a, b) => distance(a) - distance(b)).slice(0, keep)
}

/** The dishes eaten longest ago, so repeats spread out once every option is used */
function leastRecent(pool: Recipe[], lastUsed: Map<string, number>) {
  const age = (recipe: Recipe) => lastUsed.get(recipe.id) ?? -1
  const oldest = Math.min(...pool.map(age))
  return pool.filter((recipe) => age(recipe) === oldest)
}

/**
 * A week of breakfast, lunch and dinner. A dish never appears twice in one day,
 * is not repeated within the week while there are alternatives, and with a daily
 * calorie target the dishes lean toward each meal's budget.
 */
export function generatePlan(
  start: Date,
  filter: Omit<RecipeFilter, 'meal'>,
  days = 7,
  random: () => number = Math.random,
  dailyTarget?: number | null,
): PlanDay[] {
  const lastUsed = new Map<string, number>()
  const plan: PlanDay[] = []
  let slot = 0
  for (let offset = 0; offset < days; offset++) {
    const date = new Date(start)
    date.setDate(start.getDate() + offset)
    const day: PlanDay = { date: dayKey(date) }
    for (const meal of MEALS) {
      const pick = pickForSlot(filter, meal, day, lastUsed, random, dailyTarget)
      if (pick) {
        day[meal] = pick.id
        lastUsed.set(pick.id, slot)
      }
      slot += 1
    }
    plan.push(day)
  }
  return plan
}

function pickForSlot(
  filter: Omit<RecipeFilter, 'meal'>,
  meal: Meal,
  day: PlanDay,
  lastUsed: Map<string, number>,
  random: () => number,
  dailyTarget?: number | null,
) {
  const options = filterRecipes({ ...filter, meal })
  const today = new Set(MEALS.map((item) => day[item]))
  const notToday = options.filter((recipe) => !today.has(recipe.id))
  const base = notToday.length ? notToday : options
  if (!base.length) return undefined
  const fresh = base.filter((recipe) => !lastUsed.has(recipe.id))
  let pool = fresh.length ? fresh : leastRecent(base, lastUsed)
  if (dailyTarget) pool = nearBudget(pool, mealCalories(dailyTarget, meal))
  return pool[Math.floor(random() * pool.length)]
}

/** Ingredients of every planned dish, for the shopping list */
export function planRecipeIds(plan: PlanDay[]) {
  return plan.flatMap((day) =>
    MEALS.map((meal) => day[meal]).filter((id): id is string => Boolean(id)),
  )
}
