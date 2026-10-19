import * as Sentry from '@sentry/react-native'
import * as Application from 'expo-application'
import { Platform } from 'react-native'

import { Env, isDev } from '@/lib/env'

export const navigationIntegration = Sentry.reactNavigationIntegration({
  enableTimeToInitialDisplay: true,
})

/** Sentry is on only when a DSN is set and the app is not a development build. */
export const isMonitoringEnabled = Boolean(Env.SENTRY_DSN) && !isDev

export function initMonitoring() {
  if (!isMonitoringEnabled) return

  Sentry.init({
    dsn: Env.SENTRY_DSN,
    environment: Env.APP_ENV,
    release: `${Application.applicationId}@${Application.nativeApplicationVersion}+${Application.nativeBuildVersion}`,
    tracesSampleRate: Env.APP_ENV === 'production' ? 0.2 : 1,
    sendDefaultPii: false,
    integrations: [navigationIntegration],
  })
}

export function setMonitoringUser(user: { id: string; email: string } | null) {
  if (!isMonitoringEnabled) return
  Sentry.setUser(user ? { id: user.id } : null)
}

export function captureError(error: unknown, context?: Record<string, unknown>) {
  reportToCrashlytics(error, context)
  if (!isMonitoringEnabled) {
    console.error(error)
    return
  }
  Sentry.captureException(error, context && { extra: context })
}

/** Firebase Crashlytics also records handled errors whenever Firebase is configured */
function reportToCrashlytics(error: unknown, context?: Record<string, unknown>) {
  if (!Env.FIREBASE_ENABLED || isDev || Platform.OS === 'web') return
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { getCrashlytics, log, recordError } = require('@react-native-firebase/crashlytics')
    const crashlytics = getCrashlytics()
    if (context) log(crashlytics, JSON.stringify(context))
    recordError(crashlytics, error instanceof Error ? error : new Error(String(error)))
  } catch {
    // Crashlytics is unavailable in this build
  }
}

/** Wraps the root component for Sentry (touch and navigation spans) only when Sentry is on. */
export const wrapRoot = <P extends Record<string, unknown>>(Root: React.ComponentType<P>) =>
  isMonitoringEnabled ? Sentry.wrap(Root) : Root
