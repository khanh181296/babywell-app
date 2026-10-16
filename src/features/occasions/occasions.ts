import type { DietTag } from '@/features/recipes'
import { localDateKey } from '@/lib/utils'

export type Occasion = {
  id: 'lunarNewYear' | 'ramadan' | 'christmas' | 'valentine'
  emoji: string
  /** Fixed dish list, or a diet filter for the whole catalog */
  recipeIds?: string[]
  exclude?: DietTag[]
  /** [start, end] inclusive, YYYY-MM-DD */
  windows: (year: number) => [string, string][]
}

const shift = (date: string, days: number) => {
  const value = new Date(`${date}T00:00:00Z`)
  value.setUTCDate(value.getUTCDate() + days)
  return value.toISOString().slice(0, 10)
}

// Lunar New Year and the first day of Ramadan (approximate, +/- 1 day by moon sighting)
const LUNAR_NEW_YEAR: Record<number, string> = {
  2026: '2026-02-17',
  2027: '2027-02-06',
  2028: '2028-01-26',
  2029: '2029-02-13',
  2030: '2030-02-03',
}
const RAMADAN_START: Record<number, string> = {
  2026: '2026-02-18',
  2027: '2027-02-08',
  2028: '2028-01-28',
  2029: '2029-01-16',
  2030: '2030-01-06',
}

export const OCCASIONS: Occasion[] = [
  {
    id: 'lunarNewYear',
    emoji: '🧧',
    recipeIds: [
      'thit-kho-trung',
      'ga-kho-gung',
      'canh-chua-ca',
      'sweet-sour-pork',
      'japchae',
      'bulgogi',
    ],
    windows: (year) =>
      LUNAR_NEW_YEAR[year]
        ? [[shift(LUNAR_NEW_YEAR[year]!, -10), shift(LUNAR_NEW_YEAR[year]!, 5)]]
        : [],
  },
  {
    id: 'ramadan',
    emoji: '🌙',
    exclude: ['pork', 'alcohol'],
    windows: (year) =>
      RAMADAN_START[year] ? [[RAMADAN_START[year]!, shift(RAMADAN_START[year]!, 29)]] : [],
  },
  {
    id: 'valentine',
    emoji: '💝',
    recipeIds: ['carbonara', 'garlic-butter-steak', 'mushroom-soup', 'mango-sticky-rice'],
    windows: (year) => [[`${year}-02-10`, `${year}-02-14`]],
  },
  {
    id: 'christmas',
    emoji: '🎄',
    recipeIds: [
      'garlic-butter-steak',
      'mushroom-soup',
      'greek-salad',
      'fluffy-pancakes',
      'spaghetti-bolognese',
    ],
    windows: (year) => [[`${year}-12-18`, `${year}-12-26`]],
  },
]

/** Occasions happening on this date (several can overlap) */
export function activeOccasions(date: Date): Occasion[] {
  const key = localDateKey(date)
  return OCCASIONS.filter((occasion) =>
    occasion.windows(date.getFullYear()).some(([start, end]) => key >= start && key <= end),
  )
}

export const getOccasion = (id: string) => OCCASIONS.find((occasion) => occasion.id === id)
