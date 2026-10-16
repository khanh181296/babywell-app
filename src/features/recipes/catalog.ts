import type { Language } from '@/lib/i18n'

import { INGREDIENTS, RECIPES } from './data'
import type { Cuisine, Ingredient, Localized, Meal, Recipe } from './types'

export const CUISINES: Cuisine[] = [
  'vietnamese',
  'chinese',
  'korean',
  'japanese',
  'thai',
  'western',
]
export const MEALS: Meal[] = ['breakfast', 'lunch', 'dinner']

const byId = new Map(RECIPES.map((recipe) => [recipe.id, recipe]))

export const getRecipe = (id: string) => byId.get(id)
export const getIngredient = (id: string): Ingredient | undefined => INGREDIENTS[id]
export const allRecipes = () => RECIPES

/** Ingredients worth picking in the fridge screen: used by a recipe, not a seasoning or pantry staple */
export function fridgeIngredients(): Ingredient[] {
  const used = new Set(RECIPES.flatMap((recipe) => recipe.ingredients.map((item) => item.id)))
  return Object.values(INGREDIENTS).filter(
    (ingredient) =>
      used.has(ingredient.id) && !ingredient.pantry && ingredient.group !== 'seasoning',
  )
}

/** Pick the user's language, falling back to English */
export const localize = (text: Localized, language: Language) => text[language] ?? text.en

/** Meal that fits the current hour: before 10:30 breakfast, before 15:00 lunch, else dinner */
export function mealForHour(hour: number, minute = 0): Meal {
  const time = hour * 60 + minute
  if (time < 10 * 60 + 30) return 'breakfast'
  if (time < 15 * 60) return 'lunch'
  return 'dinner'
}

export type RecipeFilter = {
  meal?: Meal
  cuisines?: Cuisine[]
  vegetarian?: boolean
  maxMinutes?: number
  query?: string
  language?: Language
}

export function filterRecipes(filter: RecipeFilter, recipes: Recipe[] = RECIPES) {
  const query = filter.query?.trim().toLowerCase()
  return recipes.filter((recipe) => {
    if (filter.meal && !recipe.meals.includes(filter.meal)) return false
    if (filter.cuisines?.length && !filter.cuisines.includes(recipe.cuisine)) return false
    if (filter.vegetarian && !recipe.vegetarian) return false
    if (filter.maxMinutes && recipe.minutes > filter.maxMinutes) return false
    if (query) {
      const names = Object.values(recipe.name).join(' ').toLowerCase()
      if (!names.includes(query)) return false
    }
    return true
  })
}

/**
 * Random pick for the spin wheel. Recently eaten dishes are avoided while there are
 * other options, so the wheel does not suggest yesterday's dinner again.
 */
export function pickRecipe(
  filter: RecipeFilter,
  options: { avoid?: string[]; random?: () => number } = {},
): Recipe | null {
  const { avoid = [], random = Math.random } = options
  const candidates = filterRecipes(filter)
  if (!candidates.length) return null
  const fresh = candidates.filter((recipe) => !avoid.includes(recipe.id))
  const pool = fresh.length ? fresh : candidates
  return pool[Math.floor(random() * pool.length)] ?? null
}

export type FridgeMatch = {
  recipe: Recipe
  /** Non-pantry ingredients the user does not have */
  missing: string[]
  /** Share of non-pantry ingredients the user has, 0..1 */
  coverage: number
}

/** Rank recipes by how much of them the user can cook with what is at home. */
export function matchFridge(have: string[], recipes: Recipe[] = RECIPES): FridgeMatch[] {
  if (!have.length) return []
  const owned = new Set(have)
  return recipes
    .map((recipe) => {
      const needed = recipe.ingredients
        .map((item) => item.id)
        .filter((id) => !INGREDIENTS[id]?.pantry && INGREDIENTS[id]?.group !== 'seasoning')
      const unique = [...new Set(needed)]
      const missing = unique.filter((id) => !owned.has(id))
      const coverage = unique.length ? (unique.length - missing.length) / unique.length : 0
      return { recipe, missing, coverage }
    })
    .filter((match) => match.coverage > 0)
    .sort(
      (a, b) =>
        a.missing.length - b.missing.length ||
        b.coverage - a.coverage ||
        a.recipe.minutes - b.recipe.minutes,
    )
}

/** Scale an amount to a different number of servings, rounded for the kitchen. */
export function scaleAmount(amount: number | null, from: number, to: number) {
  if (amount == null) return null
  const scaled = (amount * to) / from
  if (scaled >= 20) return Math.round(scaled / 5) * 5
  if (scaled >= 2) return Math.round(scaled * 2) / 2
  return Math.round(scaled * 4) / 4
}

/** 0.25 -> ¼, 1.5 -> 1½ */
export function formatAmount(value: number) {
  const whole = Math.floor(value)
  const fraction = value - whole
  const symbol = fraction === 0.25 ? '¼' : fraction === 0.5 ? '½' : fraction === 0.75 ? '¾' : ''
  if (symbol) return whole ? `${whole}${symbol}` : symbol
  return Number.isInteger(value) ? String(value) : value.toFixed(1)
}

export const totalMinutes = (recipe: Recipe) => recipe.minutes + (recipe.marinateMinutes ?? 0)
