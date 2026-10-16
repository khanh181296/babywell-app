import { View } from 'react-native'

import { Text } from '@/components/ui'

import { useRecipeText } from '../hooks'
import { CUISINE_STYLE } from '../style'
import type { Recipe } from '../types'
import { EmojiText } from './emoji-tile'

/** The image people share: pastel card with the dish and the app name */
export function ShareCard({ recipe }: { recipe: Recipe }) {
  const { text, duration } = useRecipeText()
  return (
    <View
      collapsable={false}
      style={{
        width: 360,
        padding: 28,
        backgroundColor: '#FFF4EA',
        borderRadius: 32,
        alignItems: 'center',
        gap: 12,
      }}
    >
      <View
        style={{
          width: 180,
          height: 180,
          borderRadius: 40,
          backgroundColor: CUISINE_STYLE[recipe.cuisine].tile.light,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <EmojiText emoji={recipe.emoji} size={110} />
      </View>
      <Text className="text-center font-nunito-black text-3xl" style={{ color: '#402C20' }}>
        {CUISINE_STYLE[recipe.cuisine].flag} {text(recipe.name)}
      </Text>
      <Text className="font-nunito-semibold text-base" style={{ color: '#927462' }}>
        ⏱ {duration(recipe.minutes)}
      </Text>
      <View
        style={{
          marginTop: 8,
          backgroundColor: '#FF7849',
          borderRadius: 999,
          paddingHorizontal: 18,
          paddingVertical: 8,
        }}
      >
        <Text className="font-nunito-bold text-base" style={{ color: '#FFFFFF' }}>
          🎡 MealSpin
        </Text>
      </View>
    </View>
  )
}
