import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import { zustandStorage } from '../storage'

type SoundPrefs = {
  music: boolean
  effects: boolean
  setMusic: (value: boolean) => void
  setEffects: (value: boolean) => void
}

export const useSoundPrefs = create<SoundPrefs>()(
  persist(
    (set) => ({
      music: true,
      effects: true,
      setMusic: (music) => set({ music }),
      setEffects: (effects) => set({ effects }),
    }),
    { name: 'sound-prefs', storage: createJSONStorage(() => zustandStorage) },
  ),
)
