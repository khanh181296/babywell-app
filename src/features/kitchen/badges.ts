import { CUISINES, getRecipe } from '@/features/recipes'

import type { HistoryEntry } from './store'

export type BadgeId = 'firstDish' | 'streak3' | 'streak7' | 'dishes10' | 'days30' | 'worldTour'
export type Badge = { id: BadgeId; emoji: string; earned: boolean }

/** Small achievements computed from cooking history (no extra storage needed) */
export function computeBadges(
  history: HistoryEntry[],
  cookDays: string[],
  streak: number,
): Badge[] {
  const cuisines = new Set(
    history.map((entry) => getRecipe(entry.recipeId)?.cuisine).filter(Boolean),
  )
  return [
    { id: 'firstDish', emoji: '🍳', earned: history.length >= 1 },
    { id: 'streak3', emoji: '🔥', earned: streak >= 3 },
    { id: 'streak7', emoji: '🏆', earned: streak >= 7 },
    { id: 'dishes10', emoji: '👩‍🍳', earned: history.length >= 10 },
    { id: 'days30', emoji: '📅', earned: cookDays.length >= 30 },
    { id: 'worldTour', emoji: '🌏', earned: CUISINES.every((cuisine) => cuisines.has(cuisine)) },
  ]
}
