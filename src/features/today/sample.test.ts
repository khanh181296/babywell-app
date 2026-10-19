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

describe('sampleForWheel taste', () => {
  it('gives loved dishes a few seats but keeps room for new ideas', () => {
    const recipes = allRecipes()
    const liked = recipes.slice(0, 6).map((recipe) => recipe.id)
    for (let run = 0; run < 10; run++) {
      const picked = sampleForWheel(recipes, [], 9, Math.random, [], liked)
      const loved = picked.filter((recipe) => liked.includes(recipe.id)).length
      expect(loved).toBeGreaterThanOrEqual(3)
      expect(picked.length - loved).toBeGreaterThanOrEqual(3)
    }
  })
})
