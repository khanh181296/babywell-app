import { getRecipe } from '@/features/recipes'

import { activeOccasions, OCCASIONS } from './occasions'

describe('occasions', () => {
  it('finds Lunar New Year around Tet 2027', () => {
    expect(activeOccasions(new Date('2027-02-01T10:00:00Z')).map((item) => item.id)).toContain(
      'lunarNewYear',
    )
    expect(activeOccasions(new Date('2027-03-01T10:00:00Z')).map((item) => item.id)).not.toContain(
      'lunarNewYear',
    )
  })

  it('finds Christmas and Valentine every year', () => {
    expect(activeOccasions(new Date('2031-12-24T10:00:00Z')).map((item) => item.id)).toEqual([
      'christmas',
    ])
    expect(activeOccasions(new Date('2031-02-14T10:00:00Z')).map((item) => item.id)).toContain(
      'valentine',
    )
  })

  it('only lists existing recipes', () => {
    for (const occasion of OCCASIONS) {
      for (const id of occasion.recipeIds ?? []) expect(getRecipe(id)).toBeDefined()
    }
  })
})
