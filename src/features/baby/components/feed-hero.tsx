import { useEffect, useState } from 'react'
import { View } from 'react-native'
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'

import { Confetti, Float } from '@/components/motion'
import { Text } from '@/components/ui'

import { BowlBuddy, CHOMP_DELAY_MS } from './bowl-buddy'

const BUDDY = 110

/**
 * A food beside the bowl buddy. Each feed sends a copy of the food arcing into the
 * buddy's mouth, where it chomps; a first taste also bursts into confetti.
 */
export function FeedHero({
  emoji,
  tint,
  feedKey,
  burstKey,
}: {
  emoji: string
  tint: string
  feedKey: number
  burstKey: number
}) {
  const [width, setWidth] = useState(0)
  const flight = useSharedValue(0)
  useEffect(() => {
    if (!feedKey) return
    flight.value = 0
    flight.value = withTiming(1, { duration: CHOMP_DELAY_MS, easing: Easing.inOut(Easing.quad) })
  }, [feedKey, flight])

  const start = width * 0.27
  const end = width - 16 - BUDDY / 2
  const flying = useAnimatedStyle(() => ({
    opacity: flight.value > 0 && flight.value < 1 ? 1 : 0,
    transform: [
      { translateX: start + (end - start) * flight.value - 28 },
      { translateY: -50 * Math.sin(Math.PI * flight.value) },
      { scale: 1 - 0.55 * flight.value },
      { rotate: `${flight.value * 220}deg` },
    ],
  }))

  return (
    <View
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      className={`h-40 flex-row items-center justify-between overflow-hidden rounded-3xl px-4 ${tint}`}
    >
      {burstKey > 0 && (
        <Confetti burstKey={String(burstKey)} emojis={[emoji, '✨', '💕', '⭐', '🥄']} />
      )}
      <View className="flex-1 items-center">
        <Float>
          <Text className="text-center text-7xl">{emoji}</Text>
        </Float>
      </View>
      <BowlBuddy size={BUDDY} happy chompKey={feedKey} />
      {feedKey > 0 && (
        <Animated.Text
          pointerEvents="none"
          style={[{ position: 'absolute', left: 0, top: 46, fontSize: 52 }, flying]}
        >
          {emoji}
        </Animated.Text>
      )}
    </View>
  )
}
