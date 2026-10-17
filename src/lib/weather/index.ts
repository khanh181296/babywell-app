import * as Location from 'expo-location'

import { Env } from '../env'

export type WeatherMood = 'cold' | 'hot' | 'mild'
export type Weather = { temperature: number; wet: boolean; mood: WeatherMood }

/** Credit required by the data licence (CC BY 4.0) */
export const WEATHER_ATTRIBUTION = 'MET Norway · CC BY 4.0'

/** MET Norway symbol codes look like "lightrainshowers_day" or "heavysnow" */
export function isWetSymbol(symbol: string) {
  return /rain|sleet|snow|drizzle|thunder/.test(symbol)
}

export function weatherMood(temperature: number, wet: boolean): WeatherMood {
  if (temperature < 20 || wet) return 'cold'
  if (temperature >= 30) return 'hot'
  return 'mild'
}

export function weatherEmoji(weather: Weather) {
  if (weather.wet) return '🌧️'
  if (weather.mood === 'cold') return '🥶'
  if (weather.mood === 'hot') return '☀️'
  return '⛅'
}

export async function requestWeatherPermission() {
  const { status } = await Location.requestForegroundPermissionsAsync()
  return status === 'granted'
}

/** MET Norway asks every client to name itself and give a contact */
function userAgent() {
  const contact = Env.SUPPORT_EMAIL || 'github.com/khanh181296'
  return `MealSpin/1.0 (com.khanhduc.homnayangi; ${contact})`
}

/**
 * Current weather from MET Norway's open Locationforecast API, which allows
 * commercial use with attribution. Coordinates are rounded to about 10 km before
 * leaving the device, and only approximate location is asked for. Callers cache the
 * result for an hour, well within the service's fair-use limits.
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
    `https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${latitude}&lon=${longitude}`,
    { headers: { 'User-Agent': userAgent(), Accept: 'application/json' } },
  )
  if (!response.ok) return null
  const data = (await response.json()) as {
    properties?: {
      timeseries?: {
        data: {
          instant: { details: { air_temperature?: number } }
          next_1_hours?: { summary: { symbol_code: string } }
        }
      }[]
    }
  }
  const now = data.properties?.timeseries?.[0]?.data
  const air = now?.instant.details.air_temperature
  if (air === undefined) return null
  const temperature = Math.round(air)
  const wet = isWetSymbol(now?.next_1_hours?.summary.symbol_code ?? '')
  return { temperature, wet, mood: weatherMood(temperature, wet) }
}
