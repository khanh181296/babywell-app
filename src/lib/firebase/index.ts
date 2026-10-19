import { Platform } from 'react-native'

import { setAnalyticsProvider } from '@/lib/analytics'
import { Env, isDev } from '@/lib/env'

import type * as FirebaseAnalyticsProvider from './analytics-provider'
import type * as FirebaseMessaging from './messaging'

/**
 * Firebase is optional: it is configured only when the Google service files are
 * provided at build time (see .env.example). Development keeps the console provider.
 */
export function initFirebase() {
  if (!Env.FIREBASE_ENABLED || Platform.OS === 'web' || isDev) return
  // Loaded lazily so builds without Firebase never touch the native module.
  const { createFirebaseAnalyticsProvider } =
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    require('./analytics-provider') as typeof FirebaseAnalyticsProvider
  setAnalyticsProvider(createFirebaseAnalyticsProvider())
}

/** Push notifications from Firebase Cloud Messaging; does nothing when Firebase is off */
export function startPushNotifications(language: string, open: (url: string) => void) {
  if (!Env.FIREBASE_ENABLED || Platform.OS === 'web' || isDev) return () => {}
  const { initPushNotifications } =
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    require('./messaging') as typeof FirebaseMessaging
  return initPushNotifications(language, open)
}
