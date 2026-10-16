import { Platform } from 'react-native'

/**
 * Reanimated entering animations can leave views invisible on react-native-web
 * (Expo SDK 57). Use them on native only.
 */
export function entering<T>(animation: T): T | undefined {
  return Platform.OS === 'web' ? undefined : animation
}
