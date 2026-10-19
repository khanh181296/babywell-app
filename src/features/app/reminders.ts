import { BRAND } from '@/brand'
import { i18n } from '@/lib/i18n'
import { dailyReminders } from '@/lib/reminders'

/** The app's daily reminders for the next week, in the current language */
export const appReminders = (now = new Date()) =>
  dailyReminders(
    BRAND.reminderTimes,
    {
      title: i18n.t('reminders.title', { app: BRAND.name }),
      body: i18n.t('reminders.body', { app: BRAND.name }),
      url: '/',
    },
    now,
  )
