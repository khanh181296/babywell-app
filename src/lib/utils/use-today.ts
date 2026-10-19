import { useFocusEffect } from 'expo-router'
import { useCallback, useState } from 'react'
import { AppState } from 'react-native'

import { localDateKey } from './date'

/** Today's date key, refreshed whenever the screen regains focus or the app returns to the foreground */
export function useToday() {
  const [today, setToday] = useState(() => localDateKey())
  useFocusEffect(
    useCallback(() => {
      setToday(localDateKey())
      const subscription = AppState.addEventListener('change', (state) => {
        if (state === 'active') setToday(localDateKey())
      })
      return () => subscription.remove()
    }, []),
  )
  return today
}
