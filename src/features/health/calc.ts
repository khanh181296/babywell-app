import type { Meal } from '@/features/recipes'

export type Sex = 'female' | 'male'
export type Activity = 'sedentary' | 'light' | 'moderate' | 'active' | 'veryActive'
export type Goal = 'lose' | 'maintain' | 'gain'

export type BodyProfile = {
  sex: Sex
  age: number
  heightCm: number
  weightKg: number
  activity: Activity
  goal: Goal
}

export const ACTIVITIES: readonly Activity[] = [
  'sedentary',
  'light',
  'moderate',
  'active',
  'veryActive',
]
export const GOALS: readonly Goal[] = ['lose', 'maintain', 'gain']

/** Standard physical activity multipliers applied to resting energy */
const ACTIVITY_FACTOR: Record<Activity, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  veryActive: 1.9,
}

/** A moderate change of about 0.5 kg per week */
const GOAL_DELTA: Record<Goal, number> = { lose: -500, maintain: 0, gain: 300 }

/** Lowest daily intake we suggest without medical supervision */
const MIN_KCAL: Record<Sex, number> = { female: 1200, male: 1500 }

/** Share of the day's energy for each meal, leaving room for a snack */
export const MEAL_SHARE: Record<Meal, number> = { breakfast: 0.25, lunch: 0.35, dinner: 0.3 }

export const LIMITS = {
  // The equation is validated for adults; teenagers still growing need a doctor's advice
  age: [18, 100],
  heightCm: [120, 230],
  weightKg: [30, 250],
} as const

export function isValidProfile(profile: Partial<BodyProfile>): profile is BodyProfile {
  const within = (value: number | undefined, [min, max]: readonly [number, number]) =>
    value !== undefined && Number.isFinite(value) && value >= min && value <= max
  return (
    !!profile.sex &&
    !!profile.activity &&
    !!profile.goal &&
    within(profile.age, LIMITS.age) &&
    within(profile.heightCm, LIMITS.heightCm) &&
    within(profile.weightKg, LIMITS.weightKg)
  )
}

/** Resting energy by the Mifflin-St Jeor equation */
export function restingCalories({ sex, age, heightCm, weightKg }: BodyProfile) {
  return 10 * weightKg + 6.25 * heightCm - 5 * age + (sex === 'male' ? 5 : -161)
}

const roundTo = (value: number, step: number) => Math.round(value / step) * step

export function dailyCalories(profile: BodyProfile) {
  const maintain = restingCalories(profile) * ACTIVITY_FACTOR[profile.activity]
  return roundTo(Math.max(maintain + GOAL_DELTA[profile.goal], MIN_KCAL[profile.sex]), 10)
}

export function mealCalories(daily: number, meal: Meal) {
  return roundTo(daily * MEAL_SHARE[meal], 10)
}

/** Grams per day: protein 20%, carbs 50%, fat 30% of energy */
export function macros(daily: number) {
  return {
    protein: Math.round((daily * 0.2) / 4),
    carbs: Math.round((daily * 0.5) / 4),
    fat: Math.round((daily * 0.3) / 9),
  }
}

/** About 35 ml per kg of body weight, rounded to 0.1 litre */
export function waterLitres(weightKg: number) {
  return Math.round(weightKg * 0.35) / 10
}

export type BmiBand = 'under' | 'normal' | 'over' | 'obese'

export function bmi({ heightCm, weightKg }: BodyProfile) {
  const value = weightKg / (heightCm / 100) ** 2
  const band: BmiBand =
    value < 18.5 ? 'under' : value < 25 ? 'normal' : value < 30 ? 'over' : 'obese'
  return { value: Math.round(value * 10) / 10, band }
}

/** Losing weight is not offered when BMI is already below the healthy range */
export function isUnsafeGoal(profile: BodyProfile) {
  return profile.goal === 'lose' && bmi(profile).band === 'under'
}

export type FitLevel = 'light' | 'fits' | 'hearty'

/** How a dish compares with the meal budget, within a 15% margin */
export function mealFit(kcal: number, budget: number): FitLevel {
  if (kcal > budget * 1.15) return 'hearty'
  if (kcal < budget * 0.6) return 'light'
  return 'fits'
}

export const cmFromFeetInches = (feet: number, inches: number) => (feet * 12 + inches) * 2.54
export const kgFromPounds = (pounds: number) => pounds * 0.45359237
export const poundsFromKg = (kg: number) => kg / 0.45359237
export function feetInchesFromCm(cm: number) {
  const total = Math.round(cm / 2.54)
  return { feet: Math.floor(total / 12), inches: total % 12 }
}
