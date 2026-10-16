import * as Notifications from 'expo-notifications'

import { i18n } from '@/lib/i18n'

const REMINDERS = [
  {
    id: 'meal-lunch',
    hour: 10,
    minute: 30,
    title: 'reminders.lunchTitle',
    body: 'reminders.lunchBody',
  },
  {
    id: 'meal-dinner',
    hour: 16,
    minute: 30,
    title: 'reminders.dinnerTitle',
    body: 'reminders.dinnerBody',
  },
] as const

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
})

/** Ask for permission (once) and schedule the daily lunch and dinner nudges. */
export async function enableMealReminders() {
  let { status } = await Notifications.getPermissionsAsync()
  if (status !== 'granted') status = (await Notifications.requestPermissionsAsync()).status
  if (status !== 'granted') return false
  await scheduleMealReminders()
  return true
}

/** Re-schedule with the current language (also called after a language change). */
export async function scheduleMealReminders() {
  await disableMealReminders()
  for (const reminder of REMINDERS) {
    await Notifications.scheduleNotificationAsync({
      identifier: reminder.id,
      content: {
        title: i18n.t(reminder.title),
        body: i18n.t(reminder.body),
        data: { url: '/' },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: reminder.hour,
        minute: reminder.minute,
      },
    })
  }
}

export async function disableMealReminders() {
  await Promise.all(
    REMINDERS.map((reminder) =>
      Notifications.cancelScheduledNotificationAsync(reminder.id).catch(() => undefined),
    ),
  )
}
