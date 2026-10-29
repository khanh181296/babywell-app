import { BRAND } from '@/brand'
import { ageMonths, dayKey, suggestions, useBabyStore } from '@/features/baby'
import { i18n } from '@/lib/i18n'
import type { Reminder } from '@/lib/reminders'

/**
 * A morning idea for the next week, naming a food to try that day. Nothing until the baby
 * is six months old, and today is skipped once something was logged.
 */
export const appReminders = (now = new Date()): Reminder[] => {
  const { baby, tastings } = useBabyStore.getState()
  if (!baby) return []
  const [hours = 10, minutes = 30] = (BRAND.reminderTimes[0] ?? '10:30').split(':').map(Number)
  const loggedToday = tastings.some((tasting) => dayKey(tasting.at) === dayKey(now))
  const reminders: Reminder[] = []
  for (let day = 0; day < 7; day++) {
    const date = new Date(now)
    date.setDate(now.getDate() + day)
    date.setHours(hours, minutes, 0, 0)
    if (date <= now || (day === 0 && loggedToday)) continue
    const months = ageMonths(baby.birth, date)
    if (months < 6) continue
    const [food] = suggestions(tastings, months, date, 1)
    reminders.push({
      id: date.toISOString(),
      date,
      title: i18n.t('reminders.title'),
      body: food
        ? i18n.t('reminders.body', { food: i18n.t(`foods.${food}`) })
        : i18n.t('reminders.bodyPlain'),
      url: food ? `/food?key=${food}` : '/',
    })
  }
  return reminders
}
