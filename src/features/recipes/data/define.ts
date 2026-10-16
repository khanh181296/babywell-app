import type { Localized, Recipe, Unit } from '../types'

type Input = Omit<Recipe, 'ingredients' | 'steps'> & {
  ingredients: [id: string, amount: number | null, unit: Unit][]
  /** [english, vietnamese, timer in minutes] */
  steps: [en: string, vi: string, timerMinutes?: number][]
}

/** Compact authoring format for recipe files */
export function recipe({ ingredients, steps, ...rest }: Input): Recipe {
  return {
    ...rest,
    ingredients: ingredients.map(([id, amount, unit]) => ({ id, amount, unit })),
    steps: steps.map(([en, vi, minutes]) => ({
      text: { en, vi } as Localized,
      ...(minutes ? { timerSeconds: minutes * 60 } : {}),
    })),
  }
}
