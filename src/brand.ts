import brand from '../brand.json'

/**
 * Everything that makes this app different from its Wellbits siblings lives in brand.json.
 * `pnpm new-app` writes it; the rest of the base stays shared.
 */
export const BRAND = brand as {
  name: string
  slug: string
  scheme: string
  package: string
  /** Main color: icon background, buttons, highlights */
  color: string
  /** The app's object, used on the welcome screen and home placeholder */
  emoji: string
  /** Daily reminders the app offers (24h clock) */
  reminderTimes: string[]
  /** Tab bar emoji, by route name */
  tabEmoji: Record<string, string>
}
