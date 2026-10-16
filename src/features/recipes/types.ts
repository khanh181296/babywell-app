import type { Language } from '@/lib/i18n'

/** English is required; other languages fall back to it until translated. */
export type Localized = { en: string } & Partial<Record<Language, string>>

export type Cuisine = 'vietnamese' | 'chinese' | 'korean' | 'japanese' | 'thai' | 'western'
export type Meal = 'breakfast' | 'lunch' | 'dinner'
export type DishType = 'noodles' | 'rice' | 'soup' | 'main' | 'salad' | 'snack'
export type Difficulty = 1 | 2 | 3

export type Unit =
  | 'g'
  | 'ml'
  | 'piece'
  | 'tbsp'
  | 'tsp'
  | 'clove'
  | 'stalk'
  | 'bunch'
  | 'slice'
  | 'cup'
  | 'pinch'
  | 'toTaste'

export type IngredientGroup = 'protein' | 'vegetable' | 'staple' | 'dairy' | 'seasoning'

export type Ingredient = {
  id: string
  name: Localized
  group: IngredientGroup
  /** Usually already in the kitchen; ignored by "what's in my fridge" matching */
  pantry?: boolean
}

export type RecipeIngredient = {
  id: string
  /** null = "to taste" */
  amount: number | null
  unit: Unit
}

export type Step = { text: Localized; timerSeconds?: number }

export type Recipe = {
  id: string
  cuisine: Cuisine
  emoji: string
  name: Localized
  description: Localized
  meals: Meal[]
  type: DishType
  vegetarian: boolean
  spicy: boolean
  /** Hands-on and cooking time */
  minutes: number
  /** Extra waiting time before cooking (marinating), shown separately */
  marinateMinutes?: number
  difficulty: Difficulty
  servings: number
  ingredients: RecipeIngredient[]
  steps: Step[]
  /** Free-text ingredient lines for dishes the user created */
  customIngredients?: string[]
  /** Created by the user on this device */
  custom?: boolean
}
