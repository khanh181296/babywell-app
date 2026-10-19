import { Image } from 'expo-image'
import { View } from 'react-native'

import { Text } from '@/components/ui'
import { useThemeColors } from '@/lib/theme'
import { cn } from '@/lib/utils'

import { DISH_PHOTOS, dishPhotoUrl } from '../data/images'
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

export const hasDishImage = (recipeId: string) => DISH_PHOTOS.has(recipeId)

/** Big friendly emoji on the cuisine's pastel color; a dish photo fades in on top once it downloads */
export function EmojiTile({ emoji, cuisine, size = 64, className, recipeId }: EmojiTileProps) {
  const { scheme } = useThemeColors()
  const photo = recipeId && hasDishImage(recipeId) ? dishPhotoUrl(recipeId) : undefined
  const radius = Math.max(12, size * 0.16)
  return (
    <View
      className={cn('items-center justify-center overflow-hidden rounded-xl', className)}
      style={{
        width: size,
        height: size,
        borderRadius: photo ? radius : undefined,
        backgroundColor: CUISINE_STYLE[cuisine].tile[scheme],
      }}
    >
      <EmojiText emoji={emoji} size={size * 0.55} />
      {photo && (
        <Image
          source={photo}
          cachePolicy="disk"
          contentFit="cover"
          transition={200}
          accessibilityIgnoresInvertColors
          style={{ position: 'absolute', width: size, height: size }}
        />
      )}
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
