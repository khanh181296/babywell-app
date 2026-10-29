import * as Haptics from 'expo-haptics'
import { useEffect, useState } from 'react'
import { Pressable, View } from 'react-native'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Svg, { Circle, Ellipse, Path } from 'react-native-svg'

import { Text } from '@/components/ui'
import { playEffect } from '@/lib/sound'
import { useThemeColors } from '@/lib/theme'

import type { TabBarProps } from './fun-tab-bar'

/** Each tab's label turns its own colour when chosen */
const BOWLS = [
  { text: 'text-primary', blob: 'bg-peach/35' },
  { text: 'text-success', blob: 'bg-mint/40' },
  { text: 'text-warning', blob: 'bg-butter/50' },
  { text: 'text-foreground', blob: 'bg-lavender/40' },
] as const

const SPRING = { damping: 14, stiffness: 170 }

/** Size of the mascot face that peeks over the chosen tab */
const PEEK = 38

/** The bowl buddy's face in miniature, peeking over the bar */
function PeekingBuddy() {
  return (
    <Svg width={PEEK} height={PEEK} viewBox="0 0 30 30">
      <Path
        d="M3 14 H27 Q26 28 15 28 Q4 28 3 14 Z"
        fill="#FFFFFF"
        stroke="#F7A584"
        strokeWidth={1.2}
      />
      <Ellipse cx={15} cy={14} rx={12} ry={3} fill="#F7A584" />
      <Path d="M20 2 L18 11" stroke="#E9A23B" strokeWidth={1.8} strokeLinecap="round" />
      <Ellipse cx={20.5} cy={2.5} rx={2} ry={2.6} fill="#E9A23B" />
      <Circle cx={11} cy={19.5} r={1.6} fill="#4A2E22" />
      <Circle cx={19} cy={19.5} r={1.6} fill="#4A2E22" />
      <Path
        d="M12.5 23 Q15 25.5 17.5 23"
        stroke="#4A2E22"
        strokeWidth={1.3}
        fill="none"
        strokeLinecap="round"
      />
      <Circle cx={8} cy={22} r={1.6} fill="#FFB3A7" />
      <Circle cx={22} cy={22} r={1.6} fill="#FFB3A7" />
    </Svg>
  )
}

/** A soft cloud edge along the top of the bar */
function CloudEdge({ width, color }: { width: number; color: string }) {
  const bumps = Math.max(6, Math.round(width / 44))
  const step = width / bumps
  let d = `M0 14`
  for (let i = 0; i < bumps; i++) d += ` Q${step * i + step / 2} 0 ${step * (i + 1)} 14`
  d += ` V18 H0 Z`
  return (
    <Svg width={width} height={18} style={{ position: 'absolute', top: -12, left: 0 }}>
      <Path d={d} fill={color} />
    </Svg>
  )
}

/**
 * Babywell's tab bar: a cloud-topped bar where the bowl buddy peeks over the chosen tab
 * and slides across when the tab changes.
 */
export function BabyTabBar({
  state,
  descriptors,
  navigation,
  emoji,
}: TabBarProps & { emoji: Record<string, string> }) {
  const insets = useSafeAreaInsets()
  const { colors } = useThemeColors()
  const [width, setWidth] = useState(0)
  const count = state.routes.length
  const slot = width / count
  const x = useSharedValue(0)
  const bounce = useSharedValue(0)

  useEffect(() => {
    x.value = withSpring(state.index * slot + slot / 2 - PEEK / 2, SPRING)
    bounce.value = withSequence(
      withTiming(-7, { duration: 150 }),
      withSpring(0, { damping: 5, stiffness: 220 }),
    )
  }, [state.index, slot, x, bounce])

  const peek = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }, { translateY: bounce.value }],
  }))

  return (
    <View
      style={{ paddingBottom: Math.max(insets.bottom, 8), backgroundColor: colors.background }}
      className="pt-5"
    >
      <View
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        style={{ backgroundColor: colors.card }}
        className="flex-row pb-1 pt-2"
      >
        {width > 0 && <CloudEdge width={width} color={colors.card} />}
        {width > 0 && (
          <Animated.View
            pointerEvents="none"
            style={[{ position: 'absolute', top: -33, left: 0 }, peek]}
          >
            <PeekingBuddy />
          </Animated.View>
        )}
        {state.routes.map((route, index) => {
          const focused = state.index === index
          const options = descriptors[route.key]!.options
          const label = typeof options.title === 'string' ? options.title : route.name
          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            })
            if (!focused && !event.defaultPrevented) {
              void Haptics.selectionAsync()
              playEffect('pop')
              navigation.navigate(route.name, route.params)
            }
          }
          return (
            <BowlTab
              key={route.key}
              bowl={BOWLS[index % BOWLS.length]!}
              emoji={emoji[route.name] ?? '•'}
              label={label}
              focused={focused}
              onPress={onPress}
              testID={options.tabBarButtonTestID}
            />
          )
        })}
      </View>
    </View>
  )
}

function BowlTab({
  bowl,
  emoji,
  label,
  focused,
  onPress,
  testID,
}: {
  bowl: (typeof BOWLS)[number]
  emoji: string
  label: string
  focused: boolean
  onPress: () => void
  testID?: string
}) {
  const scale = useSharedValue(focused ? 1 : 0)
  const hop = useSharedValue(0)
  useEffect(() => {
    scale.value = withSpring(focused ? 1 : 0, SPRING)
    if (focused)
      hop.value = withSequence(
        withTiming(-6, { duration: 130 }),
        withSpring(0, { damping: 5, stiffness: 240 }),
      )
  }, [focused, scale, hop])
  const blobStyle = useAnimatedStyle(() => ({
    opacity: scale.value,
    transform: [{ scaleX: 0.6 + 0.4 * scale.value }, { scaleY: 0.75 + 0.25 * scale.value }],
  }))
  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: hop.value }, { scale: 1 + 0.18 * scale.value }],
  }))

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={label}
      testID={testID}
      onPress={onPress}
      className="flex-1 items-center px-1.5"
    >
      <View className="w-full items-center gap-0.5 py-1.5">
        {/* A soft blob in the tab's own colour lights up the chosen tab */}
        <Animated.View
          pointerEvents="none"
          style={[{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }, blobStyle]}
        >
          <View className={`flex-1 rounded-2xl ${bowl.blob}`} />
        </Animated.View>
        <Animated.Text style={[{ fontSize: 22, opacity: focused ? 1 : 0.7 }, iconStyle]}>
          {emoji}
        </Animated.Text>
        <Text
          variant="caption"
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.8}
          className={
            focused
              ? `font-nunito-black text-[11px] ${bowl.text}`
              : 'text-[11px] text-muted-foreground'
          }
        >
          {label}
        </Text>
      </View>
    </Pressable>
  )
}
