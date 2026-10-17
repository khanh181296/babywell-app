import { useEffect } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated'

const COUNT = 16
const GOLDEN = 2.39996

type Particle = { angle: number; distance: number; spin: number; emoji: string; delay: number }

function particles(emojis: readonly string[]): Particle[] {
  return Array.from({ length: COUNT }, (_, i) => ({
    angle: i * GOLDEN,
    distance: 90 + ((i * 37) % 70),
    spin: ((i % 2 ? 1 : -1) * (180 + ((i * 53) % 220))) as number,
    emoji: emojis[i % emojis.length]!,
    delay: (i % 4) * 25,
  }))
}

/** A burst of emoji that flies out from the center; replays whenever `burstKey` changes */
export function Confetti({
  burstKey,
  emojis = ['🎉', '✨', '🍜', '⭐', '🥢', '💛'],
}: {
  burstKey: string | number
  emojis?: readonly string[]
}) {
  const progress = useSharedValue(0)

  useEffect(() => {
    progress.value = 0
    progress.value = withTiming(1, { duration: 1200, easing: Easing.out(Easing.quad) })
  }, [burstKey, progress])

  return (
    <View
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      className="items-center justify-center"
    >
      {particles(emojis).map((particle, index) => (
        <Piece key={index} particle={particle} progress={progress} />
      ))}
    </View>
  )
}

function Piece({ particle, progress }: { particle: Particle; progress: SharedValue<number> }) {
  const local = useSharedValue(0)
  useEffect(() => {
    local.value = 0
    local.value = withDelay(particle.delay, withTiming(1, { duration: 1100 }))
  }, [particle.delay, local])

  const style = useAnimatedStyle(() => {
    const p = Math.min(progress.value, local.value)
    return {
      opacity: p === 0 ? 0 : 1 - p * p,
      transform: [
        { translateX: Math.cos(particle.angle) * particle.distance * p },
        { translateY: Math.sin(particle.angle) * particle.distance * p + 120 * p * p },
        { rotate: `${particle.spin * p}deg` },
        { scale: 0.6 + 0.6 * Math.sin(Math.PI * Math.min(p * 1.5, 1)) },
      ],
    }
  })

  return (
    <Animated.View style={[{ position: 'absolute' }, style]}>
      <Text style={{ fontSize: 24 }}>{particle.emoji}</Text>
    </Animated.View>
  )
}
