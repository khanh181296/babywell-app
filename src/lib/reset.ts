import * as Updates from 'expo-updates'
import { DevSettings, Platform } from 'react-native'

import { disableMealReminders } from './reminders'
import { kv } from './storage'

/**
 * Erases everything the app stores on this phone (lists, history, calorie profile,
 * settings) and restarts it fresh. There is no server copy to remove.
 */
export async function deleteAllData() {
  await disableMealReminders()
  kv.clearAll()
  if (Platform.OS === 'web') return globalThis.location?.reload()
  try {
    await Updates.reloadAsync()
  } catch {
    // Development builds without expo-updates enabled
    DevSettings.reload()
  }
}
