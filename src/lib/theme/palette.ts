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
  'peach',
  'mint',
  'butter',
  'lavender',
  'berry',
  'sky',
] as const

export type ColorToken = (typeof COLOR_TOKENS)[number]
export type ColorSchemeName = 'light' | 'dark'

/** RGB channels, mirrored as CSS variables in src/global.css */
export const palette: Record<ColorSchemeName, Record<ColorToken, string>> = {
  light: {
    background: '255 248 242',
    foreground: '61 40 33',
    card: '255 255 255',
    'card-foreground': '61 40 33',
    muted: '250 236 226',
    'muted-foreground': '138 110 98',
    primary: '217 101 63',
    'primary-foreground': '255 255 255',
    secondary: '255 232 220',
    'secondary-foreground': '150 62 34',
    destructive: '214 69 65',
    'destructive-foreground': '255 255 255',
    success: '58 160 110',
    warning: '226 146 30',
    border: '245 225 212',
    input: '238 212 198',
    ring: '217 101 63',
    overlay: '61 40 33',
    peach: '247 165 132',
    mint: '134 214 180',
    butter: '250 214 110',
    lavender: '184 160 232',
    berry: '240 120 150',
    sky: '130 190 236',
  },
  dark: {
    background: '30 22 20',
    foreground: '250 238 232',
    card: '44 33 30',
    'card-foreground': '250 238 232',
    muted: '56 43 39',
    'muted-foreground': '190 165 155',
    primary: '240 140 104',
    'primary-foreground': '45 18 10',
    secondary: '70 44 36',
    'secondary-foreground': '255 214 196',
    destructive: '255 112 106',
    'destructive-foreground': '45 10 10',
    success: '100 205 150',
    warning: '245 180 80',
    border: '68 52 46',
    input: '82 64 57',
    ring: '240 140 104',
    overlay: '0 0 0',
    peach: '236 150 118',
    mint: '110 190 158',
    butter: '232 196 96',
    lavender: '160 138 214',
    berry: '222 104 136',
    sky: '110 168 218',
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
