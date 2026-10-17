import {
  bmi,
  type BodyProfile,
  cmFromFeetInches,
  dailyCalories,
  isUnsafeGoal,
  isValidProfile,
  macros,
  mealCalories,
  mealFit,
  restingCalories,
  waterLitres,
} from './calc'

const woman: BodyProfile = {
  sex: 'female',
  age: 30,
  heightCm: 160,
  weightKg: 55,
  activity: 'light',
  goal: 'maintain',
}

describe('health calc', () => {
  it('uses the Mifflin-St Jeor equation', () => {
    expect(restingCalories(woman)).toBe(1239)
    expect(restingCalories({ ...woman, sex: 'male' })).toBe(1405)
  })

  it('applies activity and goal, rounded to 10 kcal', () => {
    expect(dailyCalories(woman)).toBe(1700)
    expect(dailyCalories({ ...woman, goal: 'gain' })).toBe(2000)
  })

  it('never suggests less than the safe minimum', () => {
    expect(dailyCalories({ ...woman, activity: 'sedentary', goal: 'lose' })).toBe(1200)
  })

  it('splits the day across meals and macros', () => {
    expect(mealCalories(2000, 'lunch')).toBe(700)
    expect(macros(2000)).toEqual({ protein: 100, carbs: 250, fat: 67 })
    expect(waterLitres(55)).toBe(1.9)
  })

  it('classifies BMI and meal fit', () => {
    expect(bmi(woman)).toEqual({ value: 21.5, band: 'normal' })
    expect(mealFit(300, 600)).toBe('light')
    expect(mealFit(650, 600)).toBe('fits')
    expect(mealFit(800, 600)).toBe('hearty')
  })

  it('validates ranges and converts US units', () => {
    expect(isValidProfile(woman)).toBe(true)
    expect(isValidProfile({ ...woman, age: 16 })).toBe(false)
    expect(isUnsafeGoal({ ...woman, weightKg: 45, goal: 'lose' })).toBe(true)
    expect(isUnsafeGoal({ ...woman, goal: 'lose' })).toBe(false)
    expect(Math.round(cmFromFeetInches(5, 7))).toBe(170)
  })
})
