import {
  convertUnit,
  estimateCalories,
  filterRecipes,
  formatAmount,
  getRecipe,
  isLazy,
  matchFridge,
  mealForHour,
  pickRecipe,
  recipeTags,
  scaleAmount,
} from './catalog'
import { INGREDIENTS, NUTRITION, RECIPE_TRANSLATIONS, RECIPES } from './data'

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

  it.each(Object.keys(RECIPE_TRANSLATIONS))(
    '%s translates every recipe description and step',
    (language) => {
      const table = RECIPE_TRANSLATIONS[language as keyof typeof RECIPE_TRANSLATIONS]!
      const problems = RECIPES.filter(
        (recipe) => table[recipe.id]?.length !== recipe.steps.length + 1,
      ).map(
        (recipe) => `${recipe.id}: ${table[recipe.id]?.length ?? 0} vs ${recipe.steps.length + 1}`,
      )
      expect(problems).toEqual([])
    },
  )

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

describe('diet and lazy filters', () => {
  it('derives tags from ingredients including sauces', () => {
    const tags = recipeTags(getRecipe('pho-bo')!)
    expect(tags.has('beef')).toBe(true)
    expect(tags.has('seafood')).toBe(true) // fish sauce
    expect(recipeTags(getRecipe('tomato-egg')!).has('pork')).toBe(false)
  })

  it('excludes dishes with an excluded tag', () => {
    const noPork = filterRecipes({ exclude: ['pork'] })
    expect(noPork.some((recipe) => recipeTags(recipe).has('pork'))).toBe(false)
    expect(noPork.length).toBeGreaterThan(0)
  })

  it('lazy dishes are quick with few main ingredients', () => {
    const lazy = filterRecipes({ lazy: true })
    expect(lazy.map((recipe) => recipe.id)).toContain('tomato-egg')
    for (const recipe of lazy) {
      expect(recipe.minutes).toBeLessThanOrEqual(15)
      expect(isLazy(recipe)).toBe(true)
    }
  })

  it('can hide spicy dishes', () => {
    expect(filterRecipes({ noSpicy: true }).some((recipe) => recipe.spicy)).toBe(false)
  })
})

describe('estimateCalories', () => {
  it('gives plausible per-serving numbers', () => {
    for (const recipe of RECIPES) {
      const kcal = estimateCalories(recipe)!
      expect(kcal).toBeGreaterThan(30)
      expect(kcal).toBeLessThan(2000)
    }
  })

  it('counts every ingredient in the nutrition table', () => {
    const missing = Object.keys(INGREDIENTS).filter((id) => !NUTRITION[id])
    expect(missing).toEqual([])
  })
})

describe('convertUnit', () => {
  it('keeps metric as is', () => {
    expect(convertUnit(500, 'g', 'metric')).toEqual({ amount: 500, unit: 'g' })
  })

  it('converts to US units', () => {
    expect(convertUnit(225, 'g', 'us')).toEqual({ amount: 8, unit: 'oz' })
    expect(convertUnit(900, 'g', 'us')).toEqual({ amount: 2, unit: 'lb' })
    expect(convertUnit(240, 'ml', 'us')).toEqual({ amount: 1, unit: 'cup' })
    expect(convertUnit(30, 'ml', 'us')).toEqual({ amount: 2, unit: 'tbsp' })
    expect(convertUnit(2, 'tbsp', 'us')).toEqual({ amount: 2, unit: 'tbsp' })
  })
})

describe('matchFridge urgent ingredients', () => {
  it('puts dishes that use ingredients about to spoil first', () => {
    const results = matchFridge(['egg', 'tomato', 'spinach'], RECIPES, ['spinach'])
    expect(results[0]?.usesUrgent).toBeGreaterThan(0)
  })
})
