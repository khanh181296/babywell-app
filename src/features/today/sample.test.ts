import { allRecipes } from '@/features/recipes'

import { sampleForWheel } from './sample'

describe('sampleForWheel', () => {
  const recipes = allRecipes().slice(0, 10)

  it('returns at most the wheel size', () => {
    expect(sampleForWheel(recipes, [], 8)).toHaveLength(8)
    expect(sampleForWheel(recipes.slice(0, 3), [], 8)).toHaveLength(3)
  })

  it('fills with recently eaten dishes only when needed', () => {
    const avoid = recipes.slice(0, 5).map((recipe) => recipe.id)
    const picked = sampleForWheel(recipes, avoid, 5).map((recipe) => recipe.id)
    expect(picked.some((id) => avoid.includes(id))).toBe(false)
  })
})

describe('sampleForWheel weather preference', () => {
  it('puts preferred dish types on the wheel', () => {
    const recipes = allRecipes()
    const picked = sampleForWheel(recipes, [], 8, Math.random, ['soup'])
    expect(picked.filter((recipe) => recipe.type === 'soup').length).toBeGreaterThanOrEqual(4)
  })
})
