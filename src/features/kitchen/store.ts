import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import type { Cuisine, Unit } from '@/features/recipes'
import { zustandStorage } from '@/lib/storage'

export const FREE_SPINS_PER_DAY = 5
export const SPINS_PER_AD = 5
const HISTORY_LIMIT = 30

const today = () => new Date().toISOString().slice(0, 10)

export type HistoryEntry = { recipeId: string; at: number }
export type ShoppingItem = {
  /** ingredient id + unit, so grams and pieces of the same thing stay separate */
  key: string
  ingredientId: string
  amount: number | null
  unit: Unit
  checked: boolean
}

type KitchenState = {
  favorites: string[]
  history: HistoryEntry[]
  shopping: ShoppingItem[]
  /** Ingredient ids picked in "What's in my fridge?" */
  fridge: string[]
  cuisines: Cuisine[]
  vegetarian: boolean
  quick: boolean
  remindersEnabled: boolean
  spins: { day: string; used: number; bonus: number }

  toggleFavorite: (recipeId: string) => boolean
  markCooked: (recipeId: string) => void
  addToShopping: (items: Omit<ShoppingItem, 'key' | 'checked'>[]) => number
  toggleShopping: (key: string) => void
  clearCheckedShopping: () => void
  clearShopping: () => void
  toggleFridge: (ingredientId: string) => void
  clearFridge: () => void
  setCuisines: (cuisines: Cuisine[]) => void
  setVegetarian: (value: boolean) => void
  setQuick: (value: boolean) => void
  setRemindersEnabled: (value: boolean) => void
  /** Uses one spin; returns false when none are left today */
  consumeSpin: () => boolean
  addBonusSpins: (count: number) => void
}

export const useKitchenStore = create<KitchenState>()(
  persist(
    (set, get) => ({
      favorites: [],
      history: [],
      shopping: [],
      fridge: [],
      cuisines: [],
      vegetarian: false,
      quick: false,
      remindersEnabled: false,
      spins: { day: today(), used: 0, bonus: 0 },

      toggleFavorite: (recipeId) => {
        const isFavorite = get().favorites.includes(recipeId)
        set((state) => ({
          favorites: isFavorite
            ? state.favorites.filter((id) => id !== recipeId)
            : [recipeId, ...state.favorites],
        }))
        return !isFavorite
      },

      markCooked: (recipeId) =>
        set((state) => ({
          history: [
            { recipeId, at: Date.now() },
            ...state.history.filter((entry) => entry.recipeId !== recipeId),
          ].slice(0, HISTORY_LIMIT),
        })),

      addToShopping: (items) => {
        const shopping = [...get().shopping]
        let added = 0
        for (const item of items) {
          const key = `${item.ingredientId}:${item.unit}`
          const existing = shopping.find((entry) => entry.key === key)
          if (existing) {
            if (existing.amount != null && item.amount != null) existing.amount += item.amount
            existing.checked = false
          } else {
            shopping.push({ ...item, key, checked: false })
            added++
          }
        }
        set({ shopping })
        return added || items.length
      },

      toggleShopping: (key) =>
        set((state) => ({
          shopping: state.shopping.map((item) =>
            item.key === key ? { ...item, checked: !item.checked } : item,
          ),
        })),
      clearCheckedShopping: () =>
        set((state) => ({ shopping: state.shopping.filter((item) => !item.checked) })),
      clearShopping: () => set({ shopping: [] }),

      toggleFridge: (ingredientId) =>
        set((state) => ({
          fridge: state.fridge.includes(ingredientId)
            ? state.fridge.filter((id) => id !== ingredientId)
            : [...state.fridge, ingredientId],
        })),
      clearFridge: () => set({ fridge: [] }),
      setCuisines: (cuisines) => set({ cuisines }),
      setVegetarian: (vegetarian) => set({ vegetarian }),
      setQuick: (quick) => set({ quick }),
      setRemindersEnabled: (remindersEnabled) => set({ remindersEnabled }),

      consumeSpin: () => {
        const spins = spinsForToday(get().spins)
        if (spins.used >= FREE_SPINS_PER_DAY + spins.bonus) {
          set({ spins })
          return false
        }
        set({ spins: { ...spins, used: spins.used + 1 } })
        return true
      },
      addBonusSpins: (count) => {
        const spins = spinsForToday(get().spins)
        set({ spins: { ...spins, bonus: spins.bonus + count } })
      },
    }),
    {
      name: 'kitchen',
      storage: createJSONStorage(() => zustandStorage),
      version: 1,
    },
  ),
)

/** Free spins reset every day */
function spinsForToday(spins: KitchenState['spins']) {
  return spins.day === today() ? spins : { day: today(), used: 0, bonus: 0 }
}

export function spinsLeft(spins: KitchenState['spins']) {
  const current = spinsForToday(spins)
  return Math.max(0, FREE_SPINS_PER_DAY + current.bonus - current.used)
}
