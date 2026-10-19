import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import { zustandStorage } from '@/lib/storage'

type AppState = {
  /** Finished the welcome screens */
  onboarded: boolean
  remindersEnabled: boolean
  setOnboarded: (value: boolean) => void
  setRemindersEnabled: (value: boolean) => void
}

/** App-wide preferences every Wellbits app shares */
export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      onboarded: false,
      remindersEnabled: false,
      setOnboarded: (onboarded) => set({ onboarded }),
      setRemindersEnabled: (remindersEnabled) => set({ remindersEnabled }),
    }),
    { name: 'app', storage: createJSONStorage(() => zustandStorage) },
  ),
)
