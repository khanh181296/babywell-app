import 'expo-router/entry'

import { Platform } from 'react-native'

/* eslint-disable @typescript-eslint/no-require-imports -- loaded on Android only */
if (Platform.OS === 'android') {
  // Firebase delivers background pushes itself; it only needs a handler registered.
  try {
    const messaging = require('@react-native-firebase/messaging')
    messaging.setBackgroundMessageHandler(messaging.getMessaging(), async () => {})
  } catch {
    // Builds without Firebase have no native app to register with
  }
}
