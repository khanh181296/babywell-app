import { getRecipe, recipeTags } from '@/features/recipes'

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
})
