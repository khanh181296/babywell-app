export type MealReminder = { id: string; date: Date; title: string; body: string; url: string }
export const enableMealReminders = async (_reminders: MealReminder[]) => false
export const scheduleMealReminders = async (_reminders: MealReminder[]) => {}
export const disableMealReminders = async () => {}
export const onReminderOpened = (_open: (url: string) => void) => () => {}
