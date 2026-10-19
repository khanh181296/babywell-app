import 'expo-router/entry'

import { Platform } from 'react-native'

// The Android home screen widget draws from a headless JS task.
/* eslint-disable @typescript-eslint/no-require-imports -- loaded on Android only */
if (Platform.OS === 'android') {
  require('@/lib/i18n')
  const { registerWidgetTaskHandler } = require('react-native-android-widget')
  const { widgetTaskHandler } = require('@/features/widget/task-handler')
  registerWidgetTaskHandler(widgetTaskHandler)
  // Firebase delivers background pushes itself; it only needs a handler registered.
  try {
    const messaging = require('@react-native-firebase/messaging')
    messaging.setBackgroundMessageHandler(messaging.getMessaging(), async () => {})
  } catch {
    // Builds without Firebase have no native app to register with
  }
}
