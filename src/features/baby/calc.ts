import { localDateKey } from '@/lib/utils'

import {
  type Allergen,
  ALLERGEN_FOOD,
  allergenOf,
  ALLERGENS,
  FOOD_KEYS,
  type FoodKey,
  fromMonths,
  isIronRich,
} from './foods'

export type Stage = 'tooEarly' | 'askDoctor' | 'start' | 'explore' | 'family'

export type Reaction = 'love' | 'ok' | 'dislike' | 'reaction'

export const REACTIONS: readonly Reaction[] = ['love', 'ok', 'dislike', 'reaction']

export const REACTION_EMOJI: Record<Reaction, string> = {
  love: '😍',
  ok: '🙂',
  dislike: '😖',
  reaction: '⚠️',
}

export type Tasting = { id: string; food: FoodKey; at: number; reaction: Reaction; note?: string }

/** Days after which an introduced allergen should be offered again */
export const ALLERGEN_REPEAT_DAYS = 7

/** Days to wait after a new allergen before offering the next one */
export const NEW_ALLERGEN_GAP_DAYS = 3

const DAY = 86_400_000

export const dayKey = (date: Date | number) => localDateKey(new Date(date))

/** Whole months between a birth date (YYYY-MM-DD) and now */
export function ageMonths(birth: string, now = new Date()) {
  const [year, month, day] = birth.split('-').map(Number)
  if (!year || !month || !day) return 0
  let months = (now.getFullYear() - year) * 12 + (now.getMonth() + 1 - month)
  // Not a full month yet until the birthday comes round; the 31st counts from the month's last day
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
  if (now.getDate() < Math.min(day, lastDay)) months--
  return Math.max(0, months)
}

export function stageOf(months: number): Stage {
  if (months < 4) return 'tooEarly'
  if (months < 6) return 'askDoctor'
  if (months < 9) return 'start'
  if (months < 12) return 'explore'
  return 'family'
}

/** Which of the three ways to serve a food fits the stage */
export const serveIndex = (stage: Stage) => (stage === 'explore' ? 1 : stage === 'family' ? 2 : 0)

/** Solids start at six months; some foods wait until twelve */
export const canOffer = (food: FoodKey, months: number) => months >= Math.max(6, fromMonths(food))

export type FoodRecord = {
  first: number
  last: number
  times: number
  reaction: Reaction
  /** Any tasting of this food was marked as a reaction */
  flagged: boolean
}

/** Every food tried so far, with how it went */
export function triedFoods(tastings: readonly Tasting[]) {
  const records = new Map<FoodKey, FoodRecord>()
  for (const tasting of [...tastings].sort((a, b) => a.at - b.at)) {
    const previous = records.get(tasting.food)
    records.set(tasting.food, {
      first: previous?.first ?? tasting.at,
      last: tasting.at,
      times: (previous?.times ?? 0) + 1,
      reaction: tasting.reaction,
      flagged: Boolean(previous?.flagged) || tasting.reaction === 'reaction',
    })
  }
  return records
}

export type AllergenStatus = 'notYet' | 'reaction' | 'due' | 'regular'

/** Where each allergen stands: never tried, caused a reaction, due again, or kept up */
export function allergenStatus(tastings: readonly Tasting[], now = new Date()) {
  const latest = new Map<Allergen, { last: number; flagged: boolean }>()
  for (const tasting of tastings) {
    const allergen = allergenOf(tasting.food)
    if (!allergen) continue
    const entry = latest.get(allergen)
    latest.set(allergen, {
      last: Math.max(entry?.last ?? 0, tasting.at),
      flagged: Boolean(entry?.flagged) || tasting.reaction === 'reaction',
    })
  }
  return Object.fromEntries(
    ALLERGENS.map((allergen) => {
      const entry = latest.get(allergen)
      const status: AllergenStatus = !entry
        ? 'notYet'
        : entry.flagged
          ? 'reaction'
          : now.getTime() - entry.last > ALLERGEN_REPEAT_DAYS * DAY
            ? 'due'
            : 'regular'
      return [allergen, status]
    }),
  ) as Record<Allergen, AllergenStatus>
}

/** A new allergen was first tried in the last few days, so the next one should wait */
export function allergenCooldown(tastings: readonly Tasting[], now = new Date()) {
  const records = triedFoods(tastings)
  return [...records.entries()].some(
    ([food, record]) =>
      allergenOf(food) && now.getTime() - record.first < NEW_ALLERGEN_GAP_DAYS * DAY,
  )
}

/** A number from a day, so the picks change daily but stay put within a day */
const daySeed = (now: Date) => Number(dayKey(now).replace(/-/g, '')) % 997

/**
 * Foods to try today: allergens due again first, then one new allergen when none was
 * started in the last few days, then iron-rich and other untried foods, varied by day.
 */
export function suggestions(
  tastings: readonly Tasting[],
  months: number,
  now = new Date(),
  count = 3,
) {
  if (months < 6) return []
  const records = triedFoods(tastings)
  const status = allergenStatus(tastings, now)
  const picks: FoodKey[] = []
  const add = (food: FoodKey) => {
    if (picks.length < count && !picks.includes(food) && canOffer(food, months)) picks.push(food)
  }
  // Allergens due again come first, but always leave room for something new
  for (const allergen of ALLERGENS)
    if (status[allergen] === 'due' && picks.length < count - 1) add(ALLERGEN_FOOD[allergen])
  if (!allergenCooldown(tastings, now)) {
    const next = ALLERGENS.find((allergen) => status[allergen] === 'notYet')
    if (next) add(ALLERGEN_FOOD[next])
  }
  const untried = FOOD_KEYS.filter(
    (food) => !records.has(food) && !allergenOf(food) && canOffer(food, months),
  )
  const seed = daySeed(now)
  const rotate = (list: FoodKey[]) => list.map((_, i) => list[(i + seed) % list.length]!)
  for (const food of rotate(untried.filter(isIronRich))) add(food)
  for (const food of rotate(untried)) add(food)
  return picks
}

/** Foods tried out of those the baby is old enough for */
export function progress(tastings: readonly Tasting[], months: number) {
  const records = triedFoods(tastings)
  const available = FOOD_KEYS.filter((food) => canOffer(food, Math.max(months, 6)))
  return { tried: available.filter((food) => records.has(food)).length, total: available.length }
}
