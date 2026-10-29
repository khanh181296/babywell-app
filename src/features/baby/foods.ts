export type Group = 'grain' | 'veg' | 'fruit' | 'protein' | 'dairy'

export const GROUPS: readonly Group[] = ['grain', 'veg', 'fruit', 'protein', 'dairy']

/** Soft pastel behind each group's food, readable in light and dark themes */
export const GROUP_TINT: Record<Group, string> = {
  grain: 'bg-amber-300/30',
  veg: 'bg-green-300/30',
  fruit: 'bg-pink-300/30',
  protein: 'bg-orange-300/30',
  dairy: 'bg-sky-300/30',
}

export const GROUP_EMOJI: Record<Group, string> = {
  grain: '🍚',
  veg: '🥦',
  fruit: '🍌',
  protein: '🍗',
  dairy: '🧀',
}

/** The nine foods behind most food allergies, introduced early and then kept in the diet */
export type Allergen =
  'peanut' | 'egg' | 'milk' | 'wheat' | 'soy' | 'fish' | 'shellfish' | 'sesame' | 'treeNut'

export const ALLERGENS: readonly Allergen[] = [
  'egg',
  'peanut',
  'milk',
  'wheat',
  'soy',
  'fish',
  'shellfish',
  'sesame',
  'treeNut',
]

/** How to make a food safe to eat at a given stage; each has a translated instruction */
export type Serve =
  | 'puree'
  | 'porridge'
  | 'mash'
  | 'softStrips'
  | 'smallPieces'
  | 'flaked'
  | 'minced'
  | 'scrambled'
  | 'thinButter'
  | 'quartered'
  | 'squashed'
  | 'grated'
  | 'family'

/** Why a food can choke a baby if served the wrong way */
export type Choke = 'round' | 'nuts' | 'hardRaw' | 'bones' | 'sticky'

type Food = {
  emoji: string
  group: Group
  /** Serving at 6–8, 9–11 and 12+ months */
  serve: readonly [Serve, Serve, Serve]
  allergen?: Allergen
  choke?: Choke
  /** Iron-rich, which babies need more of from six months */
  iron?: boolean
  /** Not before this age in months (default 6) */
  from?: number
}

/**
 * First foods with safe ways to serve them. Rules follow WHO (2023) complementary feeding
 * guidance, CDC and NHS weaning advice: solids from about six months, no honey or cow's
 * milk as a drink before twelve months, and choking hazards cut or cooked soft.
 */
export const FOODS = {
  congee: { emoji: '🍚', group: 'grain', serve: ['porridge', 'porridge', 'family'] },
  oats: { emoji: '🥣', group: 'grain', serve: ['porridge', 'porridge', 'family'], iron: true },
  bread: {
    emoji: '🍞',
    group: 'grain',
    serve: ['softStrips', 'smallPieces', 'family'],
    allergen: 'wheat',
  },
  pasta: {
    emoji: '🍝',
    group: 'grain',
    serve: ['mash', 'smallPieces', 'family'],
    allergen: 'wheat',
  },
  noodles: {
    emoji: '🍜',
    group: 'grain',
    serve: ['minced', 'smallPieces', 'family'],
    allergen: 'wheat',
  },
  pumpkin: { emoji: '🎃', group: 'veg', serve: ['puree', 'mash', 'smallPieces'] },
  sweetPotato: { emoji: '🍠', group: 'veg', serve: ['puree', 'softStrips', 'smallPieces'] },
  potato: { emoji: '🥔', group: 'veg', serve: ['puree', 'mash', 'smallPieces'] },
  carrot: { emoji: '🥕', group: 'veg', serve: ['puree', 'softStrips', 'grated'], choke: 'hardRaw' },
  broccoli: { emoji: '🥦', group: 'veg', serve: ['puree', 'softStrips', 'smallPieces'] },
  spinach: { emoji: '🥬', group: 'veg', serve: ['puree', 'minced', 'family'], iron: true },
  peas: { emoji: '🌱', group: 'veg', serve: ['puree', 'squashed', 'family'], iron: true },
  greenBeans: { emoji: '🫘', group: 'veg', serve: ['puree', 'softStrips', 'smallPieces'] },
  zucchini: { emoji: '🥒', group: 'veg', serve: ['puree', 'softStrips', 'smallPieces'] },
  cauliflower: { emoji: '🥬', group: 'veg', serve: ['puree', 'softStrips', 'smallPieces'] },
  tomato: { emoji: '🍅', group: 'veg', serve: ['puree', 'quartered', 'quartered'], choke: 'round' },
  cucumber: {
    emoji: '🥒',
    group: 'veg',
    serve: ['softStrips', 'grated', 'smallPieces'],
    choke: 'hardRaw',
  },
  beetroot: { emoji: '🟣', group: 'veg', serve: ['puree', 'mash', 'smallPieces'] },
  cabbage: { emoji: '🥬', group: 'veg', serve: ['puree', 'minced', 'family'] },
  mushroom: { emoji: '🍄', group: 'veg', serve: ['minced', 'minced', 'smallPieces'] },
  corn: { emoji: '🌽', group: 'veg', serve: ['puree', 'mash', 'family'] },
  avocado: { emoji: '🥑', group: 'fruit', serve: ['mash', 'softStrips', 'smallPieces'] },
  banana: { emoji: '🍌', group: 'fruit', serve: ['mash', 'softStrips', 'smallPieces'] },
  apple: { emoji: '🍎', group: 'fruit', serve: ['puree', 'grated', 'grated'], choke: 'hardRaw' },
  pear: {
    emoji: '🍐',
    group: 'fruit',
    serve: ['puree', 'softStrips', 'smallPieces'],
    choke: 'hardRaw',
  },
  mango: { emoji: '🥭', group: 'fruit', serve: ['puree', 'softStrips', 'smallPieces'] },
  papaya: { emoji: '🧡', group: 'fruit', serve: ['mash', 'softStrips', 'smallPieces'] },
  watermelon: { emoji: '🍉', group: 'fruit', serve: ['softStrips', 'softStrips', 'smallPieces'] },
  dragonFruit: { emoji: '🌸', group: 'fruit', serve: ['mash', 'softStrips', 'smallPieces'] },
  orange: { emoji: '🍊', group: 'fruit', serve: ['softStrips', 'smallPieces', 'smallPieces'] },
  strawberry: {
    emoji: '🍓',
    group: 'fruit',
    serve: ['mash', 'quartered', 'quartered'],
    choke: 'round',
  },
  blueberry: {
    emoji: '🫐',
    group: 'fruit',
    serve: ['squashed', 'squashed', 'quartered'],
    choke: 'round',
  },
  grapes: {
    emoji: '🍇',
    group: 'fruit',
    serve: ['quartered', 'quartered', 'quartered'],
    choke: 'round',
  },
  kiwi: { emoji: '🥝', group: 'fruit', serve: ['mash', 'softStrips', 'smallPieces'] },
  peach: { emoji: '🍑', group: 'fruit', serve: ['puree', 'softStrips', 'smallPieces'] },
  egg: {
    emoji: '🥚',
    group: 'protein',
    serve: ['scrambled', 'scrambled', 'family'],
    allergen: 'egg',
    iron: true,
  },
  chicken: {
    emoji: '🍗',
    group: 'protein',
    serve: ['minced', 'flaked', 'smallPieces'],
    iron: true,
    choke: 'bones',
  },
  beef: { emoji: '🥩', group: 'protein', serve: ['minced', 'minced', 'smallPieces'], iron: true },
  pork: { emoji: '🐖', group: 'protein', serve: ['minced', 'minced', 'smallPieces'], iron: true },
  liver: { emoji: '🍖', group: 'protein', serve: ['puree', 'minced', 'minced'], iron: true },
  salmon: {
    emoji: '🐟',
    group: 'protein',
    serve: ['flaked', 'flaked', 'flaked'],
    allergen: 'fish',
    iron: true,
    choke: 'bones',
  },
  whiteFish: {
    emoji: '🐠',
    group: 'protein',
    serve: ['flaked', 'flaked', 'flaked'],
    allergen: 'fish',
    choke: 'bones',
  },
  shrimp: {
    emoji: '🦐',
    group: 'protein',
    serve: ['minced', 'minced', 'smallPieces'],
    allergen: 'shellfish',
  },
  crab: {
    emoji: '🦀',
    group: 'protein',
    serve: ['minced', 'minced', 'flaked'],
    allergen: 'shellfish',
  },
  tofu: {
    emoji: '🧈',
    group: 'protein',
    serve: ['mash', 'softStrips', 'smallPieces'],
    allergen: 'soy',
    iron: true,
  },
  lentils: { emoji: '🫘', group: 'protein', serve: ['puree', 'mash', 'family'], iron: true },
  mungBeans: { emoji: '🟢', group: 'protein', serve: ['puree', 'mash', 'family'], iron: true },
  peanut: {
    emoji: '🥜',
    group: 'protein',
    serve: ['thinButter', 'thinButter', 'thinButter'],
    allergen: 'peanut',
    choke: 'nuts',
  },
  sesame: {
    emoji: '⚪',
    group: 'protein',
    serve: ['thinButter', 'thinButter', 'thinButter'],
    allergen: 'sesame',
    choke: 'sticky',
  },
  almond: {
    emoji: '🌰',
    group: 'protein',
    serve: ['thinButter', 'thinButter', 'thinButter'],
    allergen: 'treeNut',
    choke: 'nuts',
  },
  yogurt: {
    emoji: '🥛',
    group: 'dairy',
    serve: ['porridge', 'porridge', 'family'],
    allergen: 'milk',
  },
  cheese: {
    emoji: '🧀',
    group: 'dairy',
    serve: ['grated', 'smallPieces', 'smallPieces'],
    allergen: 'milk',
  },
  cowMilk: {
    emoji: '🍼',
    group: 'dairy',
    serve: ['family', 'family', 'family'],
    allergen: 'milk',
    from: 12,
  },
  honey: { emoji: '🍯', group: 'grain', serve: ['family', 'family', 'family'], from: 12 },
} as const satisfies Record<string, Food>

export type FoodKey = keyof typeof FOODS

export const FOOD_KEYS = Object.keys(FOODS) as FoodKey[]

const food = (key: FoodKey): Food => FOODS[key]

/** Youngest age in months a food is offered at */
export const fromMonths = (key: FoodKey) => food(key).from ?? 6

export const allergenOf = (key: FoodKey) => food(key).allergen

export const chokeOf = (key: FoodKey) => food(key).choke

export const isIronRich = (key: FoodKey) => Boolean(food(key).iron)

/** Food of each allergen to try it with */
export const ALLERGEN_FOOD: Record<Allergen, FoodKey> = {
  egg: 'egg',
  peanut: 'peanut',
  milk: 'yogurt',
  wheat: 'bread',
  soy: 'tofu',
  fish: 'salmon',
  shellfish: 'shrimp',
  sesame: 'sesame',
  treeNut: 'almond',
}
