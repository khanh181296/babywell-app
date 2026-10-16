import type { ColorSchemeName } from '@/lib/theme'

import type { Cuisine } from './types'

/** Flag and soft pastel tile color per cuisine (light, dark) */
export const CUISINE_STYLE: Record<
  Cuisine,
  { flag: string; tile: Record<ColorSchemeName, string> }
> = {
  vietnamese: { flag: '🇻🇳', tile: { light: '#FFE2D2', dark: '#5B3627' } },
  chinese: { flag: '🇨🇳', tile: { light: '#FFDDDD', dark: '#5B2D2D' } },
  korean: { flag: '🇰🇷', tile: { light: '#DEEBFF', dark: '#2C3B5C' } },
  japanese: { flag: '🇯🇵', tile: { light: '#FFE4EE', dark: '#5B3044' } },
  thai: { flag: '🇹🇭', tile: { light: '#DDF5E5', dark: '#264A3A' } },
  western: { flag: '🍽️', tile: { light: '#FFF1C7', dark: '#56481F' } },
}
