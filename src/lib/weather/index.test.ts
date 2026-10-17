import { isWetSymbol, weatherMood } from './index'

jest.mock('expo-location', () => ({}))

describe('weatherMood', () => {
  it.each([
    [15, false, 'cold'],
    [26, true, 'cold'],
    [33, false, 'hot'],
    [25, false, 'mild'],
  ])('%i°C wet %s -> %s', (temperature, wet, mood) => {
    expect(weatherMood(temperature, wet)).toBe(mood)
  })

  it('reads MET Norway symbol codes', () => {
    expect(isWetSymbol('lightrainshowers_day')).toBe(true)
    expect(isWetSymbol('heavysnow')).toBe(true)
    expect(isWetSymbol('partlycloudy_night')).toBe(false)
  })
})
