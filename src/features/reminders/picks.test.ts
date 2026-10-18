import { useKitchenStore } from '@/features/kitchen'
import { getRecipe, recipeTags } from '@/features/recipes'

import { upcomingReminders } from './picks'

describe('upcomingReminders', () => {
  const now = new Date(2026, 9, 18, 12, 0)

  it('suggests a concrete dish for each upcoming lunch and dinner in the next week', () => {
    const reminders = upcomingReminders(now, 7)
    // Today's lunch has passed, so 13 slots remain
    expect(reminders).toHaveLength(13)
    expect(reminders[0]!.date.getHours()).toBe(16)
    expect(reminders.every((item) => item.date > now)).toBe(true)
    expect(reminders.every((item) => item.url.startsWith('/recipe/'))).toBe(true)
    expect(new Set(reminders.map((item) => item.id)).size).toBe(reminders.length)
  })

  it('respects the diet', () => {
    useKitchenStore.setState({ exclude: ['pork', 'beef'] })
    for (const reminder of upcomingReminders(now, 7)) {
      const tags = recipeTags(getRecipe(reminder.url.replace('/recipe/', ''))!)
      expect(tags.has('pork') || tags.has('beef')).toBe(false)
    }
    useKitchenStore.setState({ exclude: [] })
  })
})
