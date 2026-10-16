import * as Location from 'expo-location'

export type WeatherMood = 'cold' | 'hot' | 'mild'
export type Weather = { temperature: number; code: number; mood: WeatherMood }

// WMO weather codes: drizzle, rain, freezing rain, showers, snow, thunderstorm
const WET_CODES = new Set([
  51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 71, 73, 75, 77, 80, 81, 82, 85, 86, 95, 96, 99,
])

export function weatherMood(temperature: number, code: number): WeatherMood {
  if (temperature < 20 || WET_CODES.has(code)) return 'cold'
  if (temperature >= 30) return 'hot'
  return 'mild'
}

export function weatherEmoji(weather: Weather) {
  if (WET_CODES.has(weather.code)) return '🌧️'
  if (weather.mood === 'cold') return '🥶'
  if (weather.mood === 'hot') return '☀️'
  return '⛅'
}

export async function requestWeatherPermission() {
  const { status } = await Location.requestForegroundPermissionsAsync()
  return status === 'granted'
}

/**
 * Current weather from Open-Meteo (free, no API key). Coordinates are rounded to
 * about 10 km before leaving the device, and only approximate location is asked for.
 */
export async function fetchWeather(): Promise<Weather | null> {
  const { status } = await Location.getForegroundPermissionsAsync()
  if (status !== 'granted') return null
  const position =
    (await Location.getLastKnownPositionAsync()) ??
    (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Lowest }))
  const latitude = position.coords.latitude.toFixed(1)
  const longitude = position.coords.longitude.toFixed(1)
  const response = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code`,
  )
  if (!response.ok) return null
  const data = (await response.json()) as {
    current?: { temperature_2m: number; weather_code: number }
  }
  if (!data.current) return null
  const temperature = Math.round(data.current.temperature_2m)
  const code = data.current.weather_code
  return { temperature, code, mood: weatherMood(temperature, code) }
}
