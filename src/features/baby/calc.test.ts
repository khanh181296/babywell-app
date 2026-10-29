import {
  ageMonths,
  allergenCooldown,
  allergenStatus,
  canOffer,
  progress,
  serveIndex,
  stageOf,
  suggestions,
  type Tasting,
  triedFoods,
} from './calc'
import { ALLERGEN_FOOD, allergenOf, FOOD_KEYS, FOODS } from './foods'

const now = new Date(2026, 9, 29, 10, 0)
const DAY = 86_400_000

const tasting = (
  food: Tasting['food'],
  daysAgo: number,
  reaction: Tasting['reaction'] = 'ok',
): Tasting => ({
  id: `${food}-${daysAgo}`,
  food,
  at: now.getTime() - daysAgo * DAY,
  reaction,
})

describe('age and stage', () => {
  it('counts whole months, waiting for the birthday in the month', () => {
    expect(ageMonths('2026-04-29', now)).toBe(6)
    expect(ageMonths('2026-04-30', now)).toBe(5)
    expect(ageMonths('2026-10-01', now)).toBe(0)
    expect(ageMonths('2027-01-01', now)).toBe(0)
  })

  it('treats a birthday on the 31st as reached on the last day of a short month', () => {
    expect(ageMonths('2026-01-31', new Date(2026, 1, 28))).toBe(1)
    expect(ageMonths('2026-01-31', new Date(2026, 1, 27))).toBe(0)
  })

  it('maps months to feeding stages and serving styles', () => {
    expect([3, 4, 6, 9, 12, 20].map(stageOf)).toEqual([
      'tooEarly',
      'askDoctor',
      'start',
      'explore',
      'family',
      'family',
    ])
    expect(serveIndex('askDoctor')).toBe(0)
    expect(serveIndex('explore')).toBe(1)
    expect(serveIndex('family')).toBe(2)
  })
})

describe('food safety rules', () => {
  it('offers no solids before six months and no honey or cow milk drink before twelve', () => {
    expect(canOffer('banana', 5)).toBe(false)
    expect(canOffer('banana', 6)).toBe(true)
    expect(canOffer('honey', 11)).toBe(false)
    expect(canOffer('cowMilk', 11)).toBe(false)
    expect(canOffer('honey', 12)).toBe(true)
  })

  it('marks every round or nut food as a choking risk and every allergen food consistently', () => {
    for (const food of ['grapes', 'blueberry', 'tomato', 'strawberry'] as const)
      expect(FOODS[food].choke).toBe('round')
    expect(FOODS.peanut.choke).toBe('nuts')
    for (const [allergen, food] of Object.entries(ALLERGEN_FOOD))
      expect(allergenOf(food)).toBe(allergen)
    // Grapes are never served whole at any stage
    expect(FOODS.grapes.serve.every((serve) => serve === 'quartered')).toBe(true)
  })

  it('suggests nothing before six months', () => {
    expect(suggestions([], 5, now)).toEqual([])
  })
})

describe('allergens', () => {
  it('tracks not tried, regular, due again and reactions', () => {
    const status = allergenStatus(
      [tasting('egg', 2), tasting('yogurt', 10), tasting('shrimp', 1, 'reaction')],
      now,
    )
    expect(status.egg).toBe('regular')
    expect(status.milk).toBe('due')
    expect(status.shellfish).toBe('reaction')
    expect(status.peanut).toBe('notYet')
  })

  it('waits a few days after a new allergen before suggesting the next', () => {
    expect(allergenCooldown([tasting('egg', 1)], now)).toBe(true)
    expect(allergenCooldown([tasting('egg', 4)], now)).toBe(false)
    const picks = suggestions([tasting('egg', 1)], 7, now)
    expect(picks.filter((food) => allergenOf(food))).toEqual([])
  })

  it('brings back an allergen that is due, then one new allergen, then other foods', () => {
    const picks = suggestions([tasting('egg', 10)], 7, now)
    expect(picks[0]).toBe('egg')
    expect(picks[1]).toBe('peanut')
    expect(picks).toHaveLength(3)
    expect(new Set(picks).size).toBe(3)
  })
})

describe('suggestion mix', () => {
  it('always leaves room for a new food when many allergens are due', () => {
    const tastings = (['egg', 'yogurt', 'bread', 'tofu', 'salmon'] as const).map((food) =>
      tasting(food, 12),
    )
    const picks = suggestions(tastings, 8, now)
    expect(picks).toHaveLength(3)
    expect(
      picks.filter((food) => allergenOf(food) && tastings.some((t) => t.food === food)),
    ).toHaveLength(2)
    expect(picks.some((food) => !tastings.some((t) => t.food === food))).toBe(true)
  })
})

describe('records and progress', () => {
  it('summarises tastings per food and flags any reaction', () => {
    const records = triedFoods([tasting('egg', 3, 'reaction'), tasting('egg', 1, 'love')])
    expect(records.get('egg')).toMatchObject({ times: 2, reaction: 'love', flagged: true })
  })

  it('counts progress against foods the baby is old enough for', () => {
    const { tried, total } = progress([tasting('banana', 1), tasting('honey', 1)], 8)
    expect(tried).toBe(1)
    expect(total).toBe(FOOD_KEYS.length - 2)
  })
})
