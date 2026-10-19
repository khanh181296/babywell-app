import {
  getInitialNotification,
  getMessaging,
  onMessage,
  onNotificationOpenedApp,
  subscribeToTopic,
} from '@react-native-firebase/messaging'
import * as Notifications from 'expo-notifications'

import { captureError } from '@/lib/monitoring'

/** Every install listens on "all" plus its language, so campaigns can target either */
export function initPushNotifications(language: string, open: (url: string) => void) {
  const messaging = getMessaging()
  for (const topic of ['all', `lang-${language}`])
    subscribeToTopic(messaging, topic).catch((error) => captureError(error, { scope: 'push' }))

  const openFrom = (data?: Record<string, unknown>) => {
    if (typeof data?.url === 'string' && data.url.startsWith('/')) open(data.url)
  }
  void getInitialNotification(messaging).then((message) => openFrom(message?.data))
  const stopOpened = onNotificationOpenedApp(messaging, (message) => openFrom(message.data))

  // Firebase does not show notifications while the app is open, so show it ourselves
  const stopForeground = onMessage(messaging, async (message) => {
    if (!message.notification) return
    await Notifications.scheduleNotificationAsync({
      content: {
        title: message.notification.title ?? '',
        body: message.notification.body ?? '',
        data: { url: message.data?.url },
      },
      trigger: null,
    })
  })

  return () => {
    stopOpened()
    stopForeground()
  }
}
