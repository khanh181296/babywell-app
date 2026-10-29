import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import { zustandStorage } from '@/lib/storage'

import type { Reaction, Tasting } from './calc'
import type { FoodKey } from './foods'

/** Tastings kept; older ones are dropped */
const MAX_TASTINGS = 2000

export type Baby = { name: string; birth: string }

type BabyState = {
  baby: Baby | null
  tastings: Tasting[]
  setBaby: (baby: Baby) => void
  log: (food: FoodKey, reaction: Reaction, note?: string, now?: Date) => Tasting
  remove: (id: string) => void
}

export const useBabyStore = create<BabyState>()(
  persist(
    (set, get) => ({
      baby: null,
      tastings: [],
      setBaby: (baby) => set({ baby: { name: baby.name.trim(), birth: baby.birth } }),
      log: (food, reaction, note, now = new Date()) => {
        const trimmed = note?.trim()
        const tasting: Tasting = {
          id: `${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`,
          food,
          at: now.getTime(),
          reaction,
          ...(trimmed ? { note: trimmed } : {}),
        }
        set({ tastings: [...get().tastings, tasting].slice(-MAX_TASTINGS) })
        return tasting
      },
      remove: (id) => set({ tastings: get().tastings.filter((tasting) => tasting.id !== id) }),
    }),
    { name: 'baby', storage: createJSONStorage(() => zustandStorage) },
  ),
)
