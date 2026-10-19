import type { Unit } from '../types'

/**
 * Rough nutrition for calorie estimates (kcal per 100 g; typical USDA values): dried
 * noodles and sticky rice as bought, fresh or steamed noodles as bought, and `rice`
 * as cooked rice, the way recipes list it for serving. Grams per unit are listed
 * where they differ from the defaults. Shown as an estimate only.
 */
type Row = [id: string, kcalPer100g: number, unitGrams?: Partial<Record<Unit, number>>]

// prettier-ignore
const ROWS: Row[] = [
  ['beef', 250], ['beef_bones', 0], ['beef_tenderloin', 190], ['steak', 290], ['beef_mince', 250],
  ['pork', 240], ['pork_belly', 520], ['pork_mince', 260], ['pork_chop', 230], ['chicken', 180], ['chicken_wings', 203, { piece: 35 }], ['sausage', 300, { piece: 50 }], ['luncheon_meat', 310],
  ['dried_shrimp', 285, { tbsp: 6 }], ['chicken_mince', 145],
  ['bacon', 420], ['shrimp', 85], ['fish', 90], ['salmon', 210], ['fish_cake', 120, { piece: 60 }],
  ['egg', 145, { piece: 50 }], ['tofu', 75, { cup: 120 }],
  ['onion', 40, { piece: 150 }], ['garlic', 150], ['shallot', 70, { piece: 30 }], ['ginger', 80],
  ['scallion', 32], ['tomato', 18, { piece: 120 }], ['potato', 77, { piece: 170 }], ['sweet_potato', 86, { piece: 170 }],
  ['carrot', 41, { piece: 70 }], ['cabbage', 25], ['kimchi', 15, { cup: 150 }], ['bok_choy', 13],
  ['broccoli', 34, { piece: 300 }], ['morning_glory', 19], ['spinach', 23], ['bean_sprouts', 30],
  ['cucumber', 15, { piece: 200 }], ['pumpkin', 26], ['banana', 89, { piece: 120 }], ['avocado', 160, { piece: 150 }], ['lettuce', 15, { bunch: 150 }], ['mushroom', 22],
  ['zucchini', 17, { piece: 200 }], ['bell_pepper', 26, { piece: 150 }], ['chili', 40, { piece: 5 }],
  ['green_beans', 31], ['okra', 33], ['green_papaya', 43], ['pineapple', 50, { cup: 165 }],
  ['pear', 42, { piece: 200 }], ['mango', 60, { piece: 300 }], ['lime', 30, { piece: 50 }], ['lemon', 29, { piece: 60 }], ['celery', 14, { stalk: 40 }],
  ['lemongrass', 99, { stalk: 20 }], ['galangal', 70], ['herbs', 30, { bunch: 30 }],
  ['thai_basil', 23, { bunch: 30, piece: 0.5, cup: 25 }], ['olives', 115], ['bamboo_shoots', 27], ['pickled_radish', 30, { piece: 10 }], ['mixed_veg', 60, { cup: 140 }],
  ['lime_leaves', 0], ['garlic_chives', 30, { cup: 50 }], ['eggplant', 25, { piece: 150 }],
  ['snow_peas', 42, { cup: 65 }], ['chinese_broccoli', 26, { stalk: 40 }],
  ['rice', 130, { cup: 160 }], ['sticky_rice', 370, { cup: 200 }], ['raw_rice', 360, { cup: 185 }], ['oats', 380, { cup: 90 }], ['mung_beans', 347, { cup: 200 }], ['rice_noodles', 300],
  ['vermicelli', 360], ['egg_noodles', 165], ['fresh_rice_noodles', 170], ['spaghetti', 370], ['soba', 340], ['glass_noodles', 350], ['mung_bean_noodles', 350], ['instant_noodles', 450, { piece: 70 }],
  ['macaroni', 370, { cup: 105 }], ['shirataki', 6],
  ['rice_cakes', 230], ['bread', 270, { piece: 80 }], ['burger_buns', 280, { piece: 60 }],
  ['rice_paper', 330, { piece: 9 }], ['wonton_wrappers', 290, { piece: 8 }], ['flour', 364, { cup: 125 }],
  ['cornstarch', 380, { tbsp: 8, tsp: 3 }], ['panko', 390], ['curry_roux', 500],
  ['coconut_milk', 200], ['coconut_water', 19], ['stock', 5], ['peanuts', 570, { cup: 145, tbsp: 9 }], ['cashews', 553, { cup: 130 }],
  ['nori', 35, { piece: 3 }], ['wakame', 45, { tbsp: 2 }],
  ['butter', 717, { tbsp: 14 }], ['milk', 60, { cup: 240 }], ['cream', 340], ['parmesan', 420],
  ['cheese', 400, { cup: 113 }], ['feta', 265], ['mozzarella', 300, { cup: 112 }],
  ['salt', 0], ['sugar', 387, { tbsp: 12.5, tsp: 4 }], ['pepper', 250, { tsp: 2 }],
  ['oil', 884, { tbsp: 13.6 }], ['olive_oil', 884, { tbsp: 13.6 }], ['soy_sauce', 55, { tbsp: 16 }],
  ['dark_soy_sauce', 60, { tbsp: 16 }], ['vinegar', 18], ['fish_sauce', 35, { tbsp: 18 }],
  ['oyster_sauce', 50, { tbsp: 18 }], ['hoisin', 220, { tbsp: 16 }], ['peanut_butter', 588, { tbsp: 16 }], ['sesame_oil', 884, { tbsp: 13.6 }], ['sesame_seeds', 570, { tsp: 3, tbsp: 9 }],
  ['cooking_wine', 130], ['mirin', 240], ['dashi', 2], ['miso', 200, { tbsp: 17 }],
  ['gochujang', 210, { tbsp: 20 }], ['gochugaru', 280, { tsp: 2 }], ['doenjang', 190],
  ['doubanjiang', 180], ['sichuan_pepper', 0], ['dried_chili', 300, { piece: 0.5 }], ['star_anise', 0],
  ['cinnamon', 0], ['coriander_seeds', 0], ['curry_paste', 120], ['red_curry_paste', 120], ['five_spice', 0], ['katsuobushi', 350, { cup: 12 }],
  ['wasabi', 290, { tsp: 5 }], ['white_wine', 82], ['curry_powder', 325, { tsp: 2 }], ['tamarind', 240], ['honey', 304, { tbsp: 21 }],
  ['ketchup', 100, { tbsp: 17 }], ['tomato_paste', 32], ['tomato_concentrate', 82, { tbsp: 16 }], ['baking_powder', 50], ['baking_soda', 0],
  ['oregano', 0], ['red_wine', 85], ['stock_cube', 250, { piece: 10 }], ['thyme', 0], ['bay_leaf', 0],
  ['vanilla', 0], ['worcestershire', 78], ['mayonnaise', 680, { tbsp: 14, cup: 220 }], ['mustard', 66, { tsp: 5 }], ['tonkatsu_sauce', 130, { tbsp: 18 }],
]

export const DEFAULT_UNIT_GRAMS: Record<Unit, number> = {
  g: 1,
  ml: 1,
  piece: 50,
  tbsp: 15,
  tsp: 5,
  clove: 5,
  stalk: 15,
  bunch: 40,
  slice: 20,
  cup: 200,
  pinch: 0.5,
  toTaste: 0,
}

export const NUTRITION: Record<string, { kcal: number; unitGrams: Partial<Record<Unit, number>> }> =
  Object.fromEntries(ROWS.map(([id, kcal, unitGrams = {}]) => [id, { kcal, unitGrams }]))
