import { Image } from 'expo-image'
import { View } from 'react-native'

import { Text } from '@/components/ui'
import { useThemeColors } from '@/lib/theme'
import { cn } from '@/lib/utils'

import { DISH_IMAGES } from '../data/images'
import { CUISINE_STYLE } from '../style'
import type { Cuisine } from '../types'

type EmojiTileProps = {
  emoji: string
  cuisine: Cuisine
  size?: number
  className?: string
  /** Shows the dish photo when one exists */
  recipeId?: string
}

export const hasDishImage = (recipeId: string) => recipeId in DISH_IMAGES

/** Dish photo when there is one, otherwise a big friendly emoji on the cuisine's pastel color */
export function EmojiTile({ emoji, cuisine, size = 64, className, recipeId }: EmojiTileProps) {
  const { scheme } = useThemeColors()
  const photo = recipeId ? DISH_IMAGES[recipeId] : undefined
  if (photo)
    return (
      <Image
        source={photo}
        contentFit="cover"
        transition={150}
        accessibilityIgnoresInvertColors
        style={{ width: size, height: size, borderRadius: Math.max(12, size * 0.16) }}
      />
    )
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
