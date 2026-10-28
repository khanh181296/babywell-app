export const COLOR_TOKENS = [
  'background',
  'foreground',
  'card',
  'card-foreground',
  'muted',
  'muted-foreground',
  'primary',
  'primary-foreground',
  'secondary',
  'secondary-foreground',
  'destructive',
  'destructive-foreground',
  'success',
  'warning',
  'border',
  'input',
  'ring',
  'overlay',
] as const

export type ColorToken = (typeof COLOR_TOKENS)[number]
export type ColorSchemeName = 'light' | 'dark'

/** RGB channels, mirrored as CSS variables in src/global.css */
export const palette: Record<ColorSchemeName, Record<ColorToken, string>> = {
  light: {
    background: '252 245 243',
    foreground: '57 32 24',
    card: '255 255 255',
    'card-foreground': '57 32 24',
    muted: '247 232 227',
    'muted-foreground': '132 102 92',
    primary: '255 126 85',
    'primary-foreground': '255 255 255',
    secondary: '248 224 216',
    'secondary-foreground': '119 55 34',
    destructive: '226 72 72',
    'destructive-foreground': '255 255 255',
    success: '48 168 112',
    warning: '236 156 40',
    border: '240 220 214',
    input: '231 206 198',
    ring: '255 126 85',
    overlay: '57 32 24',
  },
  dark: {
    background: '31 19 15',
    foreground: '247 240 237',
    card: '46 30 25',
    'card-foreground': '247 240 237',
    muted: '57 40 34',
    'muted-foreground': '194 171 163',
    primary: '255 145 111',
    'primary-foreground': '49 21 12',
    secondary: '73 47 39',
    'secondary-foreground': '244 206 194',
    destructive: '255 110 110',
    'destructive-foreground': '45 10 10',
    success: '88 204 146',
    warning: '250 186 80',
    border: '68 50 44',
    input: '83 62 55',
    ring: '255 145 111',
    overlay: '0 0 0',
  },
}

export function toRgb(channels: string, alpha = 1) {
  const [r, g, b] = channels.split(' ')
  return alpha === 1 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${alpha})`
}

export function getColors(scheme: ColorSchemeName) {
  return Object.fromEntries(
    COLOR_TOKENS.map((token) => [token, toRgb(palette[scheme][token])]),
  ) as Record<ColorToken, string>
}
