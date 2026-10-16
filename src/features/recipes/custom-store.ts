import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import { zustandStorage } from '@/lib/storage'

import type { UnitSystem } from './catalog'
import type { Recipe } from './types'

type CustomRecipesState = {
  recipes: Recipe[]
  save: (recipe: Recipe) => void
  remove: (id: string) => void
}

/** Dishes the user created; they join the wheel, explore and the weekly menu. */
export const useCustomRecipes = create<CustomRecipesState>()(
  persist(
    (set) => ({
      recipes: [],
      save: (recipe) =>
        set((state) => ({
          recipes: [recipe, ...state.recipes.filter((item) => item.id !== recipe.id)],
        })),
      remove: (id) => set((state) => ({ recipes: state.recipes.filter((item) => item.id !== id) })),
    }),
    { name: 'custom-recipes', storage: createJSONStorage(() => zustandStorage), version: 1 },
  ),
)

/** How amounts are displayed */
export const useDisplayPrefs = create<{
  unitSystem: UnitSystem
  setUnitSystem: (value: UnitSystem) => void
}>()(
  persist((set) => ({ unitSystem: 'metric', setUnitSystem: (unitSystem) => set({ unitSystem }) }), {
    name: 'display-prefs',
    storage: createJSONStorage(() => zustandStorage),
  }),
)
