import { mealCalories } from '@/features/health'
import { estimateCalories, getRecipe, recipeTags } from '@/features/recipes'

import { generatePlan, planRecipeIds } from './generate'

describe('generatePlan', () => {
  const start = new Date('2026-10-19T08:00:00Z')

  it('fills 7 days of 3 meals that fit the meal', () => {
    const plan = generatePlan(start, {})
    expect(plan).toHaveLength(7)
    for (const day of plan) {
      for (const meal of ['breakfast', 'lunch', 'dinner'] as const) {
        expect(getRecipe(day[meal]!)?.meals).toContain(meal)
      }
    }
  })

  it('avoids repeating lunch and dinner dishes within the week', () => {
    const ids = generatePlan(start, {})
      .flatMap((day) => [day.lunch, day.dinner])
      .filter(Boolean)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('respects exclusions', () => {
    const ids = planRecipeIds(generatePlan(start, { exclude: ['pork', 'beef'] }))
    for (const id of ids) {
      const tags = recipeTags(getRecipe(id)!)
      expect(tags.has('pork') || tags.has('beef')).toBe(false)
    }
  })

  it('never repeats a dish within one day, even with a single cuisine', () => {
    for (let seed = 0; seed < 20; seed++) {
      let state = seed + 1
      const random = () => ((state = (state * 16807) % 2147483647) - 1) / 2147483646
      for (const day of generatePlan(start, { cuisines: ['vietnamese'] }, 7, random)) {
        const ids = [day.breakfast, day.lunch, day.dinner].filter(Boolean)
        expect(new Set(ids).size).toBe(ids.length)
      }
    }
  })

  it('leans toward the meal budget when a daily target is set', () => {
    const gap = (target: number | null) =>
      generatePlan(start, {}, 7, () => 0.5, target).reduce(
        (sum, day) =>
          sum +
          (['lunch', 'dinner'] as const).reduce((acc, meal) => {
            const kcal = estimateCalories(getRecipe(day[meal]!)!) ?? 0
            return acc + Math.abs(kcal - mealCalories(1500, meal))
          }, 0),
        0,
      )
    expect(gap(1500)).toBeLessThan(gap(null))
  })
})
