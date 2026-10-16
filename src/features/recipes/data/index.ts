import type { Recipe } from '../types'
import { chinese } from './recipes/chinese'
import { japanese } from './recipes/japanese'
import { korean } from './recipes/korean'
import { thai } from './recipes/thai'
import { vietnamese } from './recipes/vietnamese'
import { western } from './recipes/western'

export { DIET_TAGS, type DietTag, INGREDIENT_TAGS } from './diet'
export { INGREDIENTS } from './ingredients'
export { DEFAULT_UNIT_GRAMS, NUTRITION } from './nutrition'

export const RECIPES: Recipe[] = [
  ...vietnamese,
  ...chinese,
  ...korean,
  ...japanese,
  ...thai,
  ...western,
]
