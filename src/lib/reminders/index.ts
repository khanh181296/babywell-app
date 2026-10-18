import * as Notifications from 'expo-notifications'

export type MealReminder = { id: string; date: Date; title: string; body: string; url: string }

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
})

/** Ask for permission (once) and schedule the given reminders. */
export async function enableMealReminders(reminders: MealReminder[]) {
  let { status } = await Notifications.getPermissionsAsync()
  if (status !== 'granted') status = (await Notifications.requestPermissionsAsync()).status
  if (status !== 'granted') return false
  await scheduleMealReminders(reminders)
  return true
}

/** Replaces every scheduled reminder with `reminders`, one notification each. */
export async function scheduleMealReminders(reminders: MealReminder[]) {
  await disableMealReminders()
  for (const reminder of reminders) {
    await Notifications.scheduleNotificationAsync({
      identifier: reminder.id,
      content: { title: reminder.title, body: reminder.body, data: { url: reminder.url } },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: reminder.date },
    })
  }
}

export async function disableMealReminders() {
  await Notifications.cancelAllScheduledNotificationsAsync().catch(() => undefined)
}

/** Opens the screen a tapped reminder points to, including when it launched the app. */
export function onReminderOpened(open: (url: string) => void) {
  const handle = (response: Notifications.NotificationResponse | null) => {
    const url = response?.notification.request.content.data?.url
    if (typeof url === 'string') open(url)
  }
  void Notifications.getLastNotificationResponseAsync().then(handle)
  const subscription = Notifications.addNotificationResponseReceivedListener(handle)
  return () => subscription.remove()
}
