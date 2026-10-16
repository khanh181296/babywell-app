import * as Haptics from 'expo-haptics'
import { useEffect, useImperativeHandle } from 'react'
import { View } from 'react-native'
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated'
import Svg, { Circle, G, Path, Polygon } from 'react-native-svg'
import { scheduleOnRN } from 'react-native-worklets'

import { EmojiText } from '@/features/recipes'
import { useThemeColors } from '@/lib/theme'

export type WheelSlice = { key: string; emoji: string; color: string }
export type SpinWheelRef = { spinTo: (index: number) => void }

type SpinWheelProps = {
  slices: WheelSlice[]
  size: number
  onSpinEnd: (index: number) => void
  ref?: React.Ref<SpinWheelRef>
}

const TURNS = 5
const DURATION = 3600

/** Angle math: slice i spans [i*seg, (i+1)*seg) clockwise from 12 o'clock */
function slicePath(index: number, count: number, radius: number) {
  const seg = (2 * Math.PI) / count
  const start = index * seg - Math.PI / 2
  const end = start + seg
  const x1 = radius + radius * Math.cos(start)
  const y1 = radius + radius * Math.sin(start)
  const x2 = radius + radius * Math.cos(end)
  const y2 = radius + radius * Math.sin(end)
  const large = seg > Math.PI ? 1 : 0
  return `M ${radius} ${radius} L ${x1} ${y1} A ${radius} ${radius} 0 ${large} 1 ${x2} ${y2} Z`
}

/** Rotation (deg) that brings the center of `index` under the top pointer */
export function targetRotation(current: number, index: number, count: number, turns = TURNS) {
  const seg = 360 / count
  const center = index * seg + seg / 2
  const base = current - (current % 360)
  return base + turns * 360 + ((360 - center) % 360)
}

export function SpinWheel({ slices, size, onSpinEnd, ref }: SpinWheelProps) {
  const { colors } = useThemeColors()
  const rotation = useSharedValue(0)
  const bounce = useSharedValue(1)
  const radius = size / 2
  const count = slices.length

  useImperativeHandle(ref, () => ({
    spinTo: (index: number) => {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
      rotation.value = withTiming(
        targetRotation(rotation.value, index, count),
        { duration: DURATION, easing: Easing.out(Easing.cubic) },
        (finished) => {
          if (finished) scheduleOnRN(onSpinEnd, index)
        },
      )
    },
  }))

  // Gentle idle wobble so the wheel feels alive before the first spin
  useEffect(() => {
    bounce.value = withSequence(
      withTiming(1.04, { duration: 250 }),
      withTiming(1, { duration: 250 }),
    )
  }, [slices, bounce])

  const wheelStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }, { scale: bounce.value }],
  }))

  const emojiRadius = radius * 0.64
  const emojiSize = Math.min(40, (2 * Math.PI * emojiRadius) / count / 1.6)

  return (
    <View style={{ width: size, height: size + 14 }} className="items-center">
      <Animated.View style={[{ width: size, height: size, marginTop: 14 }, wheelStyle]}>
        <Svg width={size} height={size}>
          <G>
            {slices.map((slice, index) => (
              <Path
                key={slice.key}
                d={slicePath(index, count, radius)}
                fill={slice.color}
                stroke={colors.card}
                strokeWidth={3}
              />
            ))}
          </G>
          <Circle
            cx={radius}
            cy={radius}
            r={radius - 2}
            fill="none"
            stroke={colors.primary}
            strokeWidth={4}
          />
        </Svg>
        {slices.map((slice, index) => {
          const angle = ((index + 0.5) * 2 * Math.PI) / count
          const x = radius + emojiRadius * Math.sin(angle)
          const y = radius - emojiRadius * Math.cos(angle)
          return (
            <View
              key={slice.key}
              pointerEvents="none"
              style={{
                position: 'absolute',
                left: x - emojiSize * 0.65,
                top: y - emojiSize * 0.7,
                width: emojiSize * 1.3,
                alignItems: 'center',
                transform: [{ rotate: `${(angle * 180) / Math.PI}deg` }],
              }}
            >
              <EmojiText emoji={slice.emoji} size={emojiSize} />
            </View>
          )
        })}
      </Animated.View>
      {/* Center hub */}
      <View
        pointerEvents="none"
        className="absolute items-center justify-center rounded-full border-4 border-primary bg-card"
        style={{ width: size * 0.22, height: size * 0.22, top: 14 + size * 0.39 }}
      >
        <EmojiText emoji="🍽️" size={size * 0.09} />
      </View>
      {/* Pointer */}
      <Svg width={34} height={30} style={{ position: 'absolute', top: 0 }}>
        <Polygon
          points="17,30 2,4 32,4"
          fill={colors.primary}
          stroke={colors.card}
          strokeWidth={3}
        />
      </Svg>
    </View>
  )
}
