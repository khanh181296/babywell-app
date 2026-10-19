import type { Language } from '@/lib/i18n'

import { useCustomRecipes } from './custom-store'
import {
  DEFAULT_UNIT_GRAMS,
  type DietTag,
  INGREDIENT_TAGS,
  INGREDIENTS,
  NUTRITION,
  RECIPES,
} from './data'
import type { Cuisine, Ingredient, Localized, Meal, Recipe, Unit } from './types'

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

/** Built-in plus the user's own dishes */
export const allRecipes = () => [...RECIPES, ...useCustomRecipes.getState().recipes]
export const builtInRecipes = () => RECIPES

export const getRecipe = (id: string) =>
  byId.get(id) ?? useCustomRecipes.getState().recipes.find((recipe) => recipe.id === id)
export const getIngredient = (id: string): Ingredient | undefined => INGREDIENTS[id]
export const allIngredients = (): Ingredient[] => Object.values(INGREDIENTS)

/** Ingredients that are not pantry staples or seasonings */
export const mainIngredients = (recipe: Recipe) => [
  ...new Set(
    recipe.ingredients
      .map((item) => item.id)
      .filter((id) => !INGREDIENTS[id]?.pantry && INGREDIENTS[id]?.group !== 'seasoning'),
  ),
]

/** Diet and allergy tags of a dish, derived from its ingredients */
export function recipeTags(recipe: Recipe): Set<DietTag> {
  return new Set(recipe.ingredients.flatMap((item) => INGREDIENT_TAGS[item.id] ?? []))
}

/** "Lazy" dishes: 15 minutes or less and at most 5 main ingredients */
export const isLazy = (recipe: Recipe) =>
  recipe.minutes <= 15 && mainIngredients(recipe).length <= 5

/** Estimated kcal per serving, rounded to 10. Null for user dishes without structured ingredients. */
export function estimateCalories(recipe: Recipe): number | null {
  if (!recipe.ingredients.length) return null
  let total = 0
  for (const item of recipe.ingredients) {
    const nutrition = NUTRITION[item.id]
    if (!nutrition || item.amount == null) continue
    const grams = item.amount * (nutrition.unitGrams[item.unit] ?? DEFAULT_UNIT_GRAMS[item.unit])
    // Deep-frying oil is mostly left in the pan; count about a tenth of it.
    const eaten =
      (item.id === 'oil' || item.id === 'olive_oil') && grams > 100 ? grams * 0.1 : grams
    total += (eaten * nutrition.kcal) / 100
  }
  return Math.round(total / recipe.servings / 10) * 10
}

export type UnitSystem = 'metric' | 'us'

/** Convert metric weights and volumes for US users; spoons, cups and counts stay as they are. */
export function convertUnit(
  amount: number | null,
  unit: Unit,
  system: UnitSystem,
): { amount: number | null; unit: Unit | 'oz' | 'lb' | 'flOz' } {
  if (system === 'metric' || amount == null) return { amount, unit }
  if (unit === 'g') {
    const ounces = amount / 28.35
    return ounces >= 16
      ? { amount: Math.round((ounces / 16) * 10) / 10, unit: 'lb' }
      : { amount: Math.round(ounces * 2) / 2 || 0.5, unit: 'oz' }
  }
  if (unit === 'ml') {
    if (amount >= 60) return { amount: Math.round((amount / 240) * 4) / 4, unit: 'cup' }
    if (amount >= 15) return { amount: Math.round(amount / 15), unit: 'tbsp' }
    return { amount: Math.round((amount / 5) * 2) / 2 || 0.5, unit: 'tsp' }
  }
  return { amount, unit }
}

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
  /** Hide dishes with any of these tags (allergies, diets, household members) */
  exclude?: DietTag[]
  noSpicy?: boolean
  lazy?: boolean
  /** Only these ids (an occasion collection) */
  ids?: string[]
  /** Dishes the user said they don't like */
  hide?: string[]
}

export function filterRecipes(filter: RecipeFilter, recipes: Recipe[] = allRecipes()) {
  const query = filter.query?.trim().toLowerCase()
  return recipes.filter((recipe) => {
    if (filter.meal && !recipe.meals.includes(filter.meal)) return false
    if (filter.cuisines?.length && !filter.cuisines.includes(recipe.cuisine)) return false
    if (filter.vegetarian && !recipe.vegetarian) return false
    if (filter.maxMinutes && recipe.minutes > filter.maxMinutes) return false
    if (filter.noSpicy && recipe.spicy) return false
    if (filter.lazy && !isLazy(recipe)) return false
    if (filter.ids && !filter.ids.includes(recipe.id)) return false
    if (filter.hide?.includes(recipe.id)) return false
    if (filter.exclude?.length) {
      const tags = recipeTags(recipe)
      if (filter.exclude.some((tag) => tags.has(tag))) return false
    }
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
  /** How many ingredients marked "use soon" this dish uses */
  usesUrgent: number
}

/**
 * Rank recipes by how much of them the user can cook with what is at home.
 * Dishes that use up ingredients about to spoil (`urgent`) come first.
 */
export function matchFridge(
  have: string[],
  recipes: Recipe[] = RECIPES,
  urgent: string[] = [],
): FridgeMatch[] {
  if (!have.length) return []
  const owned = new Set(have)
  const soon = new Set(urgent)
  return recipes
    .filter((recipe) => recipe.ingredients.length)
    .map((recipe) => {
      const unique = mainIngredients(recipe)
      const missing = unique.filter((id) => !owned.has(id))
      const coverage = unique.length ? (unique.length - missing.length) / unique.length : 0
      const usesUrgent = unique.filter((id) => soon.has(id)).length
      return { recipe, missing, coverage, usesUrgent }
    })
    .filter((match) => match.coverage > 0)
    .sort(
      (a, b) =>
        b.usesUrgent - a.usesUrgent ||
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
