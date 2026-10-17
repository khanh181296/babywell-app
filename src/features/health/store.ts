import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import { zustandStorage } from '@/lib/storage'

import { type BodyProfile, dailyCalories } from './calc'

type HealthState = {
  profile: BodyProfile | null
  setProfile: (profile: BodyProfile | null) => void
}

export const useHealthProfile = create<HealthState>()(
  persist((set) => ({ profile: null, setProfile: (profile) => set({ profile }) }), {
    name: 'health-profile',
    storage: createJSONStorage(() => zustandStorage),
  }),
)

/** The user's daily calorie target, or null before they fill in their profile */
export function useDailyTarget() {
  const profile = useHealthProfile((state) => state.profile)
  return profile ? dailyCalories(profile) : null
}
