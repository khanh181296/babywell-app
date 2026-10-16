import { View } from 'react-native'

import { Text } from '@/components/ui'
import { useThemeColors } from '@/lib/theme'
import { cn } from '@/lib/utils'

import { CUISINE_STYLE } from '../style'
import type { Cuisine } from '../types'

type EmojiTileProps = { emoji: string; cuisine: Cuisine; size?: number; className?: string }

/** Big friendly emoji on the cuisine's pastel color, used in place of a photo */
export function EmojiTile({ emoji, cuisine, size = 64, className }: EmojiTileProps) {
  const { scheme } = useThemeColors()
  return (
    <View
      className={cn('items-center justify-center rounded-xl', className)}
      style={{ width: size, height: size, backgroundColor: CUISINE_STYLE[cuisine].tile[scheme] }}
    >
      <EmojiText emoji={emoji} size={size * 0.55} />
    </View>
  )
}

export function EmojiText({ emoji, size }: { emoji: string; size: number }) {
  return (
    <Text style={{ fontSize: size, lineHeight: size * 1.2 }} accessibilityElementsHidden>
      {emoji}
    </Text>
  )
}
