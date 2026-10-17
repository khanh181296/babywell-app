import { useFocusEffect } from 'expo-router'
import { useCallback } from 'react'
import { AppState } from 'react-native'

import { playMusic } from './player'
import type { MusicTrack } from './sources'
import { useSoundPrefs } from './store'

/** Plays `track` while the screen is focused and the app is in the foreground */
export function useScreenMusic(track: MusicTrack) {
  const enabled = useSoundPrefs((state) => state.music)
  useFocusEffect(
    useCallback(() => {
      playMusic(enabled ? track : null)
      const subscription = AppState.addEventListener('change', (state) =>
        playMusic(enabled && state === 'active' ? track : null),
      )
      return () => {
        subscription.remove()
        playMusic(null)
      }
    }, [track, enabled]),
  )
}
