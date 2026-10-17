import type { Language } from '@/lib/i18n'

import type { Recipe } from '../types'
import { chinese } from './recipes/chinese'
import { japanese } from './recipes/japanese'
import { korean } from './recipes/korean'
import { thai } from './recipes/thai'
import { vietnamese } from './recipes/vietnamese'
import { western } from './recipes/western'
import { es } from './translations/es'
import { ja } from './translations/ja'
import { ko } from './translations/ko'
import { zh } from './translations/zh'

export { DIET_TAGS, type DietTag, INGREDIENT_TAGS } from './diet'
export { INGREDIENTS } from './ingredients'
export { DEFAULT_UNIT_GRAMS, NUTRITION } from './nutrition'

/** [description, ...steps] per recipe for languages beyond English and Vietnamese */
export const RECIPE_TRANSLATIONS: Partial<Record<Language, Record<string, string[]>>> = {
  es,
  ja,
  ko,
  zh,
}

function withTranslations(recipe: Recipe): Recipe {
  const description = { ...recipe.description }
  const steps = recipe.steps.map((step) => ({ ...step, text: { ...step.text } }))
  for (const [language, table] of Object.entries(RECIPE_TRANSLATIONS)) {
    const entry = table?.[recipe.id]
    // A partial entry would mix languages inside one recipe, so it must be complete
    if (!entry || entry.length !== recipe.steps.length + 1) continue
    const lang = language as Language
    description[lang] = entry[0]!
    entry.slice(1).forEach((text, index) => {
      steps[index]!.text[lang] = text
    })
  }
  return { ...recipe, description, steps }
}

export const RECIPES: Recipe[] = [
  ...vietnamese,
  ...chinese,
  ...korean,
  ...japanese,
  ...thai,
  ...western,
].map(withTranslations)
