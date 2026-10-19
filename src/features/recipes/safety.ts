import type { Recipe } from './types'

/**
 * Food-safety tips following USDA FSIS safe minimum internal temperatures and the
 * WHO Five Keys to Safer Food. Most come from the ingredients, so user dishes get
 * them too; a few depend on how a dish is served and are flagged by recipe.
 */
export type SafetyTip =
  | 'poultry'
  | 'mince'
  | 'wholeMeat'
  | 'seafood'
  | 'softEgg'
  | 'rareBeef'
  | 'leftoverRice'
  | 'rawSprouts'
  | 'marinate'
  | 'hygiene'
  | 'leftovers'

const POULTRY = new Set(['chicken'])
const MINCE = new Set(['pork_mince', 'beef_mince'])
const MINCED_POULTRY = new Set(['chicken_mince'])
const WHOLE_MEAT = new Set([
  'beef',
  'steak',
  'beef_tenderloin',
  'pork',
  'pork_belly',
  'pork_chop',
  'bacon',
])
const SEAFOOD = new Set(['shrimp', 'fish', 'salmon'])

/** Serving styles that ingredients alone cannot tell */
const SERVED: Record<string, SafetyTip[]> = {
  'pho-bo': ['rareBeef', 'rawSprouts'],
  'bun-cha': ['rawSprouts'],
  'pad-thai': ['rawSprouts'],
  'goi-cuon': ['rawSprouts'],
  'khao-pad': ['leftoverRice'],
  'garlic-butter-steak': ['rareBeef'],
  carbonara: ['softEgg'],
  oyakodon: ['softEgg'],
  katsudon: ['softEgg'],
  bibimbap: ['softEgg'],
  'kimchi-fried-rice': ['softEgg', 'leftoverRice'],
  'pad-kra-pao': ['softEgg'],
  'com-suon': ['softEgg'],
  'egg-fried-rice': ['leftoverRice'],
}

export function safetyTips(recipe: Recipe): SafetyTip[] {
  const ids = new Set(recipe.ingredients.map((item) => item.id))
  const has = (group: Set<string>) => [...group].some((id) => ids.has(id))
  const tips = new Set<SafetyTip>(SERVED[recipe.id] ?? [])
  if (has(POULTRY) || has(MINCED_POULTRY)) tips.add('poultry')
  if (has(MINCE)) tips.add('mince')
  // Rare beef has its own advice, so skip the generic whole-cut temperature there
  if (has(WHOLE_MEAT) && !tips.has('rareBeef')) tips.add('wholeMeat')
  if (has(SEAFOOD)) tips.add('seafood')
  const rawProtein = [POULTRY, MINCE, MINCED_POULTRY, WHOLE_MEAT, SEAFOOD].some(has)
  if (recipe.marinateMinutes && rawProtein) tips.add('marinate')
  tips.add('hygiene')
  tips.add('leftovers')
  const order: SafetyTip[] = [
    'rareBeef',
    'softEgg',
    'rawSprouts',
    'leftoverRice',
    'poultry',
    'mince',
    'wholeMeat',
    'seafood',
    'marinate',
    'hygiene',
    'leftovers',
  ]
  return order.filter((tip) => tips.has(tip))
}
