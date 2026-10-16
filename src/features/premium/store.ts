import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import { zustandStorage } from '@/lib/storage'

/**
 * MealSpin Plus entitlement. Billing is connected once the product exists in
 * Play Console / App Store Connect; until then `purchase` explains it is coming soon.
 */
export const usePremium = create<{ plus: boolean; setPlus: (value: boolean) => void }>()(
  persist((set) => ({ plus: false, setPlus: (plus) => set({ plus }) }), {
    name: 'premium',
    storage: createJSONStorage(() => zustandStorage),
  }),
)

/** Resolves true when the user now has Plus */
export async function purchasePlus(): Promise<boolean> {
  return false
}

export async function restorePlus(): Promise<boolean> {
  return usePremium.getState().plus
}
