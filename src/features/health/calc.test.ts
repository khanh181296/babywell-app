import {
  bmi,
  type BodyProfile,
  cmFromFeetInches,
  dailyCalories,
  isTeen,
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

  it('uses the growth equation for teenagers and ignores weight goals', () => {
    const girl = { ...woman, age: 15, weightKg: 50, heightCm: 160, goal: 'lose' as const }
    expect(isTeen(girl)).toBe(true)
    expect(dailyCalories(girl)).toBe(1850)
    expect(dailyCalories({ ...girl, goal: 'gain' })).toBe(1850)
    expect(
      dailyCalories({
        ...girl,
        sex: 'male',
        age: 16,
        weightKg: 60,
        heightCm: 170,
        activity: 'moderate',
      }),
    ).toBe(2670)
    // 6-year-old boy, 20 kg, 115 cm, light activity
    expect(
      dailyCalories({
        ...girl,
        sex: 'male',
        age: 6,
        weightKg: 20,
        heightCm: 115,
        activity: 'light',
      }),
    ).toBe(1410)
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
    expect(isValidProfile({ ...woman, age: 2 })).toBe(false)
    expect(isValidProfile({ ...woman, age: 6, heightCm: 115, weightKg: 20 })).toBe(true)
    expect(isValidProfile({ ...woman, age: 15 })).toBe(true)
    expect(isUnsafeGoal({ ...woman, weightKg: 45, goal: 'lose' })).toBe(true)
    expect(isUnsafeGoal({ ...woman, goal: 'lose' })).toBe(false)
    expect(Math.round(cmFromFeetInches(5, 7))).toBe(170)
  })
})
