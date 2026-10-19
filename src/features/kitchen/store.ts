import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import type { Cuisine, DietTag, Meal, Unit } from '@/features/recipes'
import { zustandStorage } from '@/lib/storage'
import { localDateKey } from '@/lib/utils'

export const FREE_SPINS_PER_DAY = 5
export const SPINS_PER_AD = 5
const HISTORY_LIMIT = 30

const today = () => localDateKey()

export type HistoryEntry = { recipeId: string; at: number }
export type Member = { id: string; name: string; emoji: string; avoid: DietTag[]; noSpicy: boolean }
export type PlanDay = { date: string } & Partial<Record<Meal, string>>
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
  /** Fridge items to use up soon */
  urgent: string[]
  cuisines: Cuisine[]
  /** What I never eat (allergies, religion, preference) */
  exclude: DietTag[]
  noSpicy: boolean
  lazy: boolean
  weatherEnabled: boolean
  members: Member[]
  /** Members eating today; empty means just me */
  eatingToday: string[]
  /** Days (YYYY-MM-DD) with at least one finished dish, for streaks */
  cookDays: string[]
  plan: PlanDay[]
  vegetarian: boolean
  quick: boolean
  remindersEnabled: boolean
  spins: { day: string; used: number; bonus: number }

  toggleFavorite: (recipeId: string) => boolean
  /** Dishes hidden from the wheel, menu and reminders */
  disliked: string[]
  toggleDisliked: (recipeId: string) => boolean
  markCooked: (recipeId: string) => void
  addToShopping: (items: Omit<ShoppingItem, 'key' | 'checked'>[]) => number
  toggleShopping: (key: string) => void
  clearCheckedShopping: () => void
  clearShopping: () => void
  toggleFridge: (ingredientId: string) => void
  toggleUrgent: (ingredientId: string) => void
  toggleExclude: (tag: DietTag) => void
  setNoSpicy: (value: boolean) => void
  setLazy: (value: boolean) => void
  setWeatherEnabled: (value: boolean) => void
  saveMember: (member: Member) => void
  removeMember: (id: string) => void
  toggleEatingToday: (id: string) => void
  setPlan: (plan: PlanDay[]) => void
  setPlanSlot: (date: string, meal: Meal, recipeId: string) => void
  clearFridge: () => void
  setCuisines: (cuisines: Cuisine[]) => void
  setVegetarian: (value: boolean) => void
  setQuick: (value: boolean) => void
  setRemindersEnabled: (value: boolean) => void
  /** The first-run welcome has been completed */
  onboarded: boolean
  setOnboarded: () => void
  /** Uses one spin; returns false when none are left today */
  consumeSpin: () => boolean
  addBonusSpins: (count: number) => void
}

export const useKitchenStore = create<KitchenState>()(
  persist(
    (set, get) => ({
      favorites: [],
      disliked: [],
      history: [],
      shopping: [],
      fridge: [],
      urgent: [],
      cuisines: [],
      exclude: [],
      noSpicy: false,
      lazy: false,
      weatherEnabled: false,
      members: [],
      eatingToday: [],
      cookDays: [],
      plan: [],
      vegetarian: false,
      quick: false,
      remindersEnabled: false,
      spins: { day: today(), used: 0, bonus: 0 },

      toggleDisliked: (recipeId) => {
        const hidden = get().disliked.includes(recipeId)
        set((state) => ({
          disliked: hidden
            ? state.disliked.filter((id) => id !== recipeId)
            : [recipeId, ...state.disliked],
          // A disliked dish is no longer a favorite
          favorites: hidden ? state.favorites : state.favorites.filter((id) => id !== recipeId),
        }))
        return !hidden
      },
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
          cookDays: state.cookDays.includes(today())
            ? state.cookDays
            : [...state.cookDays, today()].slice(-400),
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
      clearFridge: () => set({ fridge: [], urgent: [] }),
      toggleUrgent: (ingredientId) =>
        set((state) => ({
          urgent: state.urgent.includes(ingredientId)
            ? state.urgent.filter((id) => id !== ingredientId)
            : [...state.urgent, ingredientId],
          fridge: state.fridge.includes(ingredientId)
            ? state.fridge
            : [...state.fridge, ingredientId],
        })),
      toggleExclude: (tag) =>
        set((state) => ({
          exclude: state.exclude.includes(tag)
            ? state.exclude.filter((item) => item !== tag)
            : [...state.exclude, tag],
        })),
      setNoSpicy: (noSpicy) => set({ noSpicy }),
      setLazy: (lazy) => set({ lazy }),
      setWeatherEnabled: (weatherEnabled) => set({ weatherEnabled }),
      saveMember: (member) =>
        set((state) => ({
          members: state.members.some((item) => item.id === member.id)
            ? state.members.map((item) => (item.id === member.id ? member : item))
            : [...state.members, member],
        })),
      removeMember: (id) =>
        set((state) => ({
          members: state.members.filter((item) => item.id !== id),
          eatingToday: state.eatingToday.filter((item) => item !== id),
        })),
      toggleEatingToday: (id) =>
        set((state) => ({
          eatingToday: state.eatingToday.includes(id)
            ? state.eatingToday.filter((item) => item !== id)
            : [...state.eatingToday, id],
        })),
      setPlan: (plan) => set({ plan }),
      setPlanSlot: (date, meal, recipeId) =>
        set((state) => ({
          plan: state.plan.map((day) => (day.date === date ? { ...day, [meal]: recipeId } : day)),
        })),
      setCuisines: (cuisines) => set({ cuisines }),
      setVegetarian: (vegetarian) => set({ vegetarian }),
      setQuick: (quick) => set({ quick }),
      setRemindersEnabled: (remindersEnabled) => set({ remindersEnabled }),
      onboarded: false,
      setOnboarded: () => set({ onboarded: true }),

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
      version: 2,
      // v1 -> v2 only added fields; defaults fill them in
      migrate: (persisted) => persisted as KitchenState,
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

/** Everything the current eaters avoid: my own exclusions plus today's members */
export function activeExclusions(
  state: Pick<KitchenState, 'exclude' | 'noSpicy' | 'members' | 'eatingToday' | 'disliked'>,
) {
  const members = state.members.filter((member) => state.eatingToday.includes(member.id))
  return {
    exclude: [...new Set([...state.exclude, ...members.flatMap((member) => member.avoid)])],
    noSpicy: state.noSpicy || members.some((member) => member.noSpicy),
    hide: state.disliked,
  }
}

/** Consecutive days with cooking, ending today or yesterday */
export function currentStreak(cookDays: string[], now = new Date()) {
  const days = new Set(cookDays)
  const key = (date: Date) => localDateKey(date)
  const cursor = new Date(now)
  if (!days.has(key(cursor))) cursor.setDate(cursor.getDate() - 1)
  let streak = 0
  while (days.has(key(cursor))) {
    streak++
    cursor.setDate(cursor.getDate() - 1)
  }
  return streak
}
