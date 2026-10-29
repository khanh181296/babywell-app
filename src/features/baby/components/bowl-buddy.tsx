import * as Haptics from 'expo-haptics'
import { useEffect, useState } from 'react'
import { Pressable, View } from 'react-native'
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated'
import Svg, { Circle, Ellipse, Path } from 'react-native-svg'

import { EmojiPop } from '@/components/motion'
import { playEffect } from '@/lib/sound'

const INK = '#4A2E22'
const BOWL = '#FFF6EE'
const RIM = '#F7C9B2'
const SPOON = '#E9A23B'

const HEARTS = ['💕', '💛', '✨', '🧡'] as const

/** How long a fed food takes to fly into the bowl before the chomping starts */
export const CHOMP_DELAY_MS = 520

/**
 * Babywell's bowl buddy: bobs along and wiggles its spoon when happy. With `pokeable`,
 * a tap makes it jump with a boing and a little heart.
 */
export function BowlBuddy({
  size = 120,
  happy = false,
  pokeable = false,
  label,
  chompKey = 0,
}: {
  size?: number
  happy?: boolean
  pokeable?: boolean
  label?: string
  /** Changes each time the buddy is fed, to play two happy chomps */
  chompKey?: number
}) {
  const bob = useSharedValue(0)
  const wiggle = useSharedValue(0)
  const jump = useSharedValue(0)
  /** A separate hop for feeding, so a poke and a chomp never fight over one value */
  const fed = useSharedValue(0)
  const [pokes, setPokes] = useState(0)
  const [mouthOpen, setMouthOpen] = useState(false)
  useEffect(() => {
    if (!chompKey) return
    // Open, close, open, close: a little nom-nom once the food lands
    const timers = [0, 160, 320, 480].map((delay, index) =>
      setTimeout(() => setMouthOpen(index % 2 === 0), CHOMP_DELAY_MS + delay),
    )
    fed.value = withDelay(
      CHOMP_DELAY_MS + 520,
      withSequence(
        withTiming(1, { duration: 140, easing: Easing.out(Easing.quad) }),
        withTiming(0, { duration: 320, easing: Easing.bounce }),
      ),
    )
    return () => timers.forEach(clearTimeout)
  }, [chompKey, fed])
  useEffect(() => {
    bob.value = withRepeat(
      withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    )
  }, [bob])
  useEffect(() => {
    wiggle.value = happy
      ? withRepeat(
          withSequence(withTiming(1, { duration: 220 }), withTiming(-1, { duration: 220 })),
          -1,
          true,
        )
      : withTiming(0)
  }, [happy, wiggle])
  const body = useAnimatedStyle(() => ({
    transform: [
      { translateY: -4 * bob.value - size * 0.18 * Math.max(jump.value, fed.value) },
      { scaleX: 1 + 0.06 * jump.value },
      { scaleY: 1 - 0.04 * jump.value },
    ],
  }))
  const spoon = useAnimatedStyle(() => ({ transform: [{ rotate: `${wiggle.value * 12}deg` }] }))

  const poke = () => {
    playEffect('boing')
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    jump.value = withSequence(
      withTiming(1, { duration: 140, easing: Easing.out(Easing.quad) }),
      withTiming(0, { duration: 320, easing: Easing.bounce }),
    )
    setPokes((value) => value + 1)
  }

  const art = (
    <View style={{ width: size, height: size }}>
      <Animated.View style={[{ position: 'absolute', width: size, height: size }, spoon]}>
        <Svg width={size} height={size} viewBox="0 0 100 100">
          <Path d="M64 10 L70 40" stroke={SPOON} strokeWidth={5} strokeLinecap="round" />
          <Ellipse cx={62} cy={8} rx={6} ry={8} fill={SPOON} />
        </Svg>
      </Animated.View>
      <Animated.View style={body}>
        <Svg width={size} height={size} viewBox="0 0 100 100">
          <Ellipse cx={50} cy={94} rx={26} ry={3} fill={INK} opacity={0.12} />
          <Path d="M12 44 H88 Q86 88 50 90 Q14 88 12 44 Z" fill={BOWL} />
          <Ellipse cx={50} cy={44} rx={38} ry={8} fill={RIM} />
          <Ellipse cx={50} cy={43} rx={32} ry={5} fill="#FFE2B8" />
          <Circle cx={39} cy={62} r={4} fill={INK} />
          <Circle cx={61} cy={62} r={4} fill={INK} />
          <Circle cx={40.3} cy={60.6} r={1.3} fill="#fff" />
          <Circle cx={62.3} cy={60.6} r={1.3} fill="#fff" />
          {mouthOpen ? (
            <Ellipse cx={50} cy={72} rx={6} ry={5} fill={INK} />
          ) : (
            <Path
              d={happy ? 'M43 70 Q50 78 57 70' : 'M44 71 Q50 75 56 71'}
              stroke={INK}
              strokeWidth={2.8}
              fill="none"
              strokeLinecap="round"
            />
          )}
          <Circle cx={30} cy={69} r={4} fill="#FFB3A7" />
          <Circle cx={70} cy={69} r={4} fill="#FFB3A7" />
        </Svg>
      </Animated.View>
      {chompKey > 0 && (
        <View pointerEvents="none" className="absolute inset-0 items-center justify-center">
          <EmojiPop emoji="💕" popKey={`chomp-${chompKey}`} size={size * 0.32} />
        </View>
      )}
      {pokes > 0 && (
        <View pointerEvents="none" className="absolute inset-0 items-center justify-center">
          <EmojiPop
            emoji={HEARTS[pokes % HEARTS.length]!}
            popKey={String(pokes)}
            size={size * 0.3}
          />
        </View>
      )}
    </View>
  )

  if (!pokeable) return art
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={poke} hitSlop={8}>
      {art}
    </Pressable>
  )
}
