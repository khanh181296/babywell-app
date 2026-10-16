import {
  filterRecipes,
  formatAmount,
  getRecipe,
  matchFridge,
  mealForHour,
  pickRecipe,
  scaleAmount,
} from './catalog'
import { INGREDIENTS, RECIPES } from './data'

describe('recipe data', () => {
  it('has unique ids', () => {
    const ids = RECIPES.map((recipe) => recipe.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('only references known ingredients', () => {
    const unknown = RECIPES.flatMap((recipe) =>
      recipe.ingredients
        .filter((item) => !INGREDIENTS[item.id])
        .map((item) => `${recipe.id}:${item.id}`),
    )
    expect(unknown).toEqual([])
  })

  it('has English and Vietnamese text for every recipe and step', () => {
    for (const recipe of RECIPES) {
      expect(recipe.name.vi).toBeTruthy()
      expect(recipe.description.vi).toBeTruthy()
      for (const step of recipe.steps) expect(step.text.vi).toBeTruthy()
    }
  })

  it('names every recipe in all supported languages', () => {
    for (const recipe of RECIPES) {
      for (const language of ['es', 'ko', 'ja', 'zh'] as const) {
        expect(recipe.name[language]).toBeTruthy()
      }
    }
  })

  it('covers every meal for every cuisine', () => {
    const cuisines = [...new Set(RECIPES.map((recipe) => recipe.cuisine))]
    for (const cuisine of cuisines) {
      for (const meal of ['lunch', 'dinner'] as const) {
        expect(filterRecipes({ cuisines: [cuisine], meal }).length).toBeGreaterThan(0)
      }
    }
  })
})

describe('mealForHour', () => {
  it.each([
    [7, 0, 'breakfast'],
    [10, 29, 'breakfast'],
    [10, 30, 'lunch'],
    [14, 59, 'lunch'],
    [18, 0, 'dinner'],
  ])('%i:%i -> %s', (hour, minute, meal) => {
    expect(mealForHour(hour, minute)).toBe(meal)
  })
})

describe('pickRecipe', () => {
  it('respects meal and cuisine filters', () => {
    for (let index = 0; index < 20; index++) {
      const recipe = pickRecipe({ meal: 'breakfast', cuisines: ['vietnamese'] })
      expect(recipe?.cuisine).toBe('vietnamese')
      expect(recipe?.meals).toContain('breakfast')
    }
  })

  it('avoids recently eaten dishes while others exist', () => {
    const options = filterRecipes({ cuisines: ['korean'] }).map((recipe) => recipe.id)
    const keep = options[0]!
    const recipe = pickRecipe({ cuisines: ['korean'] }, { avoid: options.slice(1) })
    expect(recipe?.id).toBe(keep)
  })

  it('returns null when nothing matches', () => {
    expect(
      pickRecipe({ cuisines: ['thai'], meal: 'breakfast', vegetarian: true, maxMinutes: 5 }),
    ).toBeNull()
  })
})

describe('matchFridge', () => {
  it('puts fully cookable dishes first and lists what is missing', () => {
    const results = matchFridge(['egg', 'tomato', 'scallion'])
    expect(results[0]?.recipe.id).toBe('tomato-egg')
    expect(results[0]?.missing).toEqual([])
  })

  it('ignores pantry staples and seasonings', () => {
    const tomatoEgg = getRecipe('tomato-egg')!
    const match = matchFridge(['egg'], [tomatoEgg])[0]
    expect(match?.missing).toEqual(['tomato', 'scallion'])
  })

  it('returns nothing for an empty fridge', () => {
    expect(matchFridge([])).toEqual([])
  })
})

describe('amounts', () => {
  it('scales and rounds', () => {
    expect(scaleAmount(300, 2, 4)).toBe(600)
    expect(scaleAmount(1, 2, 3)).toBe(1.5)
    expect(scaleAmount(0.5, 2, 1)).toBe(0.25)
    expect(scaleAmount(null, 2, 4)).toBeNull()
  })

  it('formats fractions', () => {
    expect(formatAmount(0.25)).toBe('¼')
    expect(formatAmount(1.5)).toBe('1½')
    expect(formatAmount(3)).toBe('3')
  })
})
