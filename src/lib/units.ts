import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import { zustandStorage } from '@/lib/storage'

export type UnitSystem = 'metric' | 'us'

/** Metric or US units, shared by every screen that shows an amount */
export const useDisplayPrefs = create<{
  unitSystem: UnitSystem
  setUnitSystem: (value: UnitSystem) => void
}>()(
  persist((set) => ({ unitSystem: 'metric', setUnitSystem: (unitSystem) => set({ unitSystem }) }), {
    name: 'display-prefs',
    storage: createJSONStorage(() => zustandStorage),
  }),
)
