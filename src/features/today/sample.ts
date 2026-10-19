import type { DishType, Recipe } from '@/features/recipes'

/**
 * Up to `size` recipes for the wheel, preferring ones not eaten recently and,
 * when the weather says so, dish types that suit it (soups on a cold day). Dishes
 * the user loves or cooks often get a few seats too, so the wheel learns their taste
 * while still mixing in new ideas.
 */
export function sampleForWheel(
  candidates: Recipe[],
  avoid: string[],
  size = 8,
  random: () => number = Math.random,
  prefer: DishType[] = [],
  liked: string[] = [],
) {
  const shuffle = (items: Recipe[]) =>
    items
      .map((item) => ({ item, key: random() }))
      .sort((a, b) => a.key - b.key)
      .map(({ item }) => item)
  const preferred = (recipe: Recipe) => prefer.includes(recipe.type)
  const fresh = shuffle(candidates.filter((recipe) => !avoid.includes(recipe.id)))
  const recent = shuffle(candidates.filter((recipe) => avoid.includes(recipe.id)))
  // Weather favorites fill about half the wheel so it still feels random
  const favorites = fresh.filter(preferred).slice(0, Math.ceil(size / 2))
  // Loved dishes take up to a third of the wheel
  const loved = fresh
    .filter((recipe) => liked.includes(recipe.id) && !favorites.includes(recipe))
    .slice(0, Math.floor(size / 3))
  const rest = fresh.filter((recipe) => !favorites.includes(recipe) && !loved.includes(recipe))
  return [...favorites, ...loved, ...rest, ...recent].slice(0, size)
}

/** Small deterministic PRNG so a wheel can be re-created from its seed during render */
export function seededRandom(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let value = Math.imul(state ^ (state >>> 15), 1 | state)
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}
