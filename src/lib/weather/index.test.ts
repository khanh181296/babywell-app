import { weatherMood } from './index'

jest.mock('expo-location', () => ({}))

describe('weatherMood', () => {
  it.each([
    [15, 0, 'cold'],
    [26, 61, 'cold'],
    [33, 0, 'hot'],
    [25, 2, 'mild'],
  ])('%i°C code %i -> %s', (temperature, code, mood) => {
    expect(weatherMood(temperature, code)).toBe(mood)
  })
})
