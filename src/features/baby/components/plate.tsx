import { Pressable, View } from 'react-native'
import Svg, { Circle, Ellipse } from 'react-native-svg'

import { Float } from '@/components/motion'
import { Text } from '@/components/ui'

/** Where up to three foods sit on the plate, as fractions of its size */
const SPOTS = [
  { x: 0.5, y: 0.3 },
  { x: 0.28, y: 0.62 },
  { x: 0.72, y: 0.62 },
] as const

/** A round plate with a few foods on it, each one tappable */
export function Plate({
  foods,
  size = 220,
  onPick,
}: {
  foods: readonly { key: string; emoji: string; label: string }[]
  size?: number
  onPick: (key: string) => void
}) {
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 100 100" style={{ position: 'absolute' }}>
        <Ellipse cx={50} cy={53} rx={47} ry={45} fill="#00000014" />
        <Circle cx={50} cy={50} r={46} fill="#FFFFFF" />
        <Circle cx={50} cy={50} r={36} fill="#FFF3E8" />
        {Array.from({ length: 12 }, (_, i) => (
          <Circle
            key={i}
            cx={50 + 41 * Math.cos((i / 12) * Math.PI * 2)}
            cy={50 + 41 * Math.sin((i / 12) * Math.PI * 2)}
            r={1.6}
            fill={['#F7A584', '#86D6B4', '#FAD66E', '#B8A0E8'][i % 4]}
          />
        ))}
      </Svg>
      {foods.slice(0, SPOTS.length).map((food, index) => {
        const spot = SPOTS[index]!
        return (
          <Pressable
            key={food.key}
            accessibilityRole="button"
            accessibilityLabel={food.label}
            onPress={() => onPick(food.key)}
            testID={`try-${food.key}`}
            style={{
              position: 'absolute',
              left: spot.x * size - size * 0.17,
              top: spot.y * size - size * 0.17,
              width: size * 0.34,
              alignItems: 'center',
            }}
            className="active:scale-95"
          >
            <Float distance={3 + index}>
              <Text style={{ fontSize: size * 0.16, lineHeight: size * 0.2, textAlign: 'center' }}>
                {food.emoji}
              </Text>
            </Float>
          </Pressable>
        )
      })}
    </View>
  )
}
