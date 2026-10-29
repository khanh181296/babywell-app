import en from '@/translations/en.json'
import es from '@/translations/es.json'
import ja from '@/translations/ja.json'
import ko from '@/translations/ko.json'
import vi from '@/translations/vi.json'
import zh from '@/translations/zh.json'

import { ALLERGENS, FOOD_KEYS, FOODS } from './foods'

describe('food library', () => {
  it('has 150 foods, each with a name, serving steps and warnings in every language', () => {
    expect(FOOD_KEYS).toHaveLength(150)
    for (const translation of [en, vi, es, ko, ja, zh]) {
      const names = translation.foods as Record<string, string>
      const serve = translation.serve as Record<string, string>
      const choke = translation.choke as Record<string, string>
      const allergens = translation.allergens as Record<string, string>
      for (const key of FOOD_KEYS) {
        const food = FOODS[key] as { serve: readonly string[]; choke?: string }
        expect(names[key]).toBeTruthy()
        for (const step of food.serve) expect(serve[step]).toBeTruthy()
        if (food.choke) expect(choke[food.choke]).toBeTruthy()
      }
      for (const allergen of ALLERGENS) expect(allergens[allergen]).toBeTruthy()
    }
  })

  it('never offers honey or cow milk as a drink before twelve months', () => {
    expect(FOODS.honey.from).toBe(12)
    expect(FOODS.cowMilk.from).toBe(12)
  })
})
