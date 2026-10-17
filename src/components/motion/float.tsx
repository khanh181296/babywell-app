import { type PropsWithChildren, useEffect } from 'react'
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated'

/** Gentle up-and-down bob, for hero emoji */
export function Float({ children, distance = 6 }: PropsWithChildren<{ distance?: number }>) {
  const t = useSharedValue(0)
  useEffect(() => {
    t.value = withRepeat(
      withTiming(1, { duration: 1600, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    )
    return () => cancelAnimation(t)
  }, [t])
  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: -distance * t.value }, { rotate: `${(t.value - 0.5) * 6}deg` }],
  }))
  return <Animated.View style={style}>{children}</Animated.View>
}

/** Soft breathing scale while `active`, to invite a tap */
export function Pulse({ children, active }: PropsWithChildren<{ active: boolean }>) {
  const t = useSharedValue(0)
  useEffect(() => {
    if (active)
      t.value = withRepeat(
        withTiming(1, { duration: 900, easing: Easing.inOut(Easing.sin) }),
        -1,
        true,
      )
    else {
      cancelAnimation(t)
      t.value = withTiming(0, { duration: 150 })
    }
    return () => cancelAnimation(t)
  }, [active, t])
  const style = useAnimatedStyle(() => ({ transform: [{ scale: 1 + 0.035 * t.value }] }))
  return <Animated.View style={[{ width: '100%' }, style]}>{children}</Animated.View>
}

/** A big emoji that pops up and fades away; replays when `popKey` changes */
export function EmojiPop({
  emoji,
  popKey,
  size = 96,
}: {
  emoji: string
  popKey: string
  size?: number
}) {
  const t = useSharedValue(1)
  useEffect(() => {
    t.value = 0
    t.value = withTiming(1, { duration: 900, easing: Easing.out(Easing.cubic) })
  }, [popKey, t])
  const style = useAnimatedStyle(() => ({
    opacity: t.value < 0.25 ? t.value * 4 : 1 - (t.value - 0.25) / 0.75,
    transform: [{ scale: 0.4 + 1.4 * t.value }, { translateY: -30 * t.value }],
  }))
  return (
    <Animated.Text pointerEvents="none" style={[{ position: 'absolute', fontSize: size }, style]}>
      {emoji}
    </Animated.Text>
  )
}
