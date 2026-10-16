import type { Recipe } from '../types'
import { chinese } from './recipes/chinese'
import { japanese } from './recipes/japanese'
import { korean } from './recipes/korean'
import { thai } from './recipes/thai'
import { vietnamese } from './recipes/vietnamese'
import { western } from './recipes/western'

export { INGREDIENTS } from './ingredients'

export const RECIPES: Recipe[] = [
  ...vietnamese,
  ...chinese,
  ...korean,
  ...japanese,
  ...thai,
  ...western,
]
