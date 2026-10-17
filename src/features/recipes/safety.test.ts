import { getRecipe } from './catalog'
import { RECIPES } from './data'
import { safetyTips } from './safety'

describe('safetyTips', () => {
  it('flags rare beef and raw sprouts in pho, without the generic beef temperature', () => {
    const tips = safetyTips(getRecipe('pho-bo')!)
    expect(tips).toEqual(expect.arrayContaining(['rareBeef', 'rawSprouts']))
    expect(tips).not.toContain('wholeMeat')
  })

  it('derives cooking temperatures from ingredients', () => {
    expect(safetyTips(getRecipe('chicken-teriyaki')!)).toContain('poultry')
    expect(safetyTips(getRecipe('bun-cha')!)).toContain('mince')
    expect(safetyTips(getRecipe('tom-yum')!)).toContain('seafood')
    expect(safetyTips(getRecipe('carbonara')!)).toContain('softEgg')
    expect(safetyTips(getRecipe('egg-fried-rice')!)).toContain('leftoverRice')
  })

  it('always reminds about hygiene and leftovers', () => {
    for (const recipe of RECIPES) {
      expect(safetyTips(recipe)).toEqual(expect.arrayContaining(['hygiene', 'leftovers']))
    }
  })
})
