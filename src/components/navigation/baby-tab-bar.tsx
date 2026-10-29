import * as Haptics from 'expo-haptics'
import { useEffect } from 'react'
import { Pressable, View } from 'react-native'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Svg, { Path } from 'react-native-svg'

import { Text } from '@/components/ui'
import { playEffect } from '@/lib/sound'
import { useThemeColors } from '@/lib/theme'

import type { TabBarProps } from './fun-tab-bar'

type Tone = 'peach' | 'mint' | 'butter' | 'lavender'

/** Each tab has its own colour, like a set of baby bowls */
const TONE: Record<Tone, { bubble: string; label: string; spoon: string }> = {
  peach: { bubble: 'bg-peach/45', label: 'text-primary', spoon: '#E9A23B' },
  mint: { bubble: 'bg-mint/45', label: 'text-success', spoon: '#3AA06E' },
  butter: { bubble: 'bg-butter/55', label: 'text-warning', spoon: '#D9653F' },
  lavender: { bubble: 'bg-lavender/45', label: 'text-foreground', spoon: '#8C6BD8' },
}

const ORDER: readonly Tone[] = ['peach', 'mint', 'butter', 'lavender']

const SPRING = { damping: 12, stiffness: 200 }

/**
 * Babywell's tab bar: a bib-like strip where the chosen tab gets a coloured bowl and a
 * little spoon that wiggles in, each tab in its own colour.
 */
export function BabyTabBar({
  state,
  descriptors,
  navigation,
  emoji,
}: TabBarProps & { emoji: Record<string, string> }) {
  const insets = useSafeAreaInsets()
  const { colors } = useThemeColors()
  return (
    <View
      style={{ paddingBottom: Math.max(insets.bottom, 10), backgroundColor: colors.background }}
      className="px-3 pt-1.5"
    >
      <View
        className="flex-row rounded-[28px] border-b-4 border-dotted border-peach/70 bg-card px-1.5 pb-1 pt-2"
        style={{
          shadowColor: colors.foreground,
          shadowOpacity: 0.1,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 5 },
          elevation: 7,
        }}
      >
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
              playEffect('tap')
              navigation.navigate(route.name, route.params)
            }
          }
          return (
            <GardenTab
              key={route.key}
              tone={ORDER[index % ORDER.length]!}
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

function GardenTab({
  tone,
  emoji,
  label,
  focused,
  onPress,
  testID,
}: {
  tone: Tone
  emoji: string
  label: string
  focused: boolean
  onPress: () => void
  testID?: string
}) {
  const grow = useSharedValue(focused ? 1 : 0)
  const hop = useSharedValue(0)
  useEffect(() => {
    grow.value = withSpring(focused ? 1 : 0, SPRING)
    if (focused)
      hop.value = withSequence(
        withTiming(-8, { duration: 140 }),
        withSpring(0, { damping: 5, stiffness: 240 }),
      )
  }, [focused, grow, hop])

  const bubble = useAnimatedStyle(() => ({
    opacity: grow.value,
    transform: [{ scale: 0.4 + 0.6 * grow.value }],
  }))
  const sprout = useAnimatedStyle(() => ({
    opacity: grow.value,
    transform: [{ scale: grow.value }, { rotate: `${(1 - grow.value) * -60 + 20}deg` }],
  }))
  const icon = useAnimatedStyle(() => ({ transform: [{ translateY: hop.value }] }))
  const colors = TONE[tone]

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={label}
      testID={testID}
      onPress={onPress}
      className="flex-1 items-center gap-0.5"
    >
      <View className="h-11 w-14 items-center justify-center">
        <Animated.View
          style={[{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }, bubble]}
        >
          <View className={`flex-1 rounded-full ${colors.bubble}`} />
        </Animated.View>
        <Animated.View style={[{ position: 'absolute', right: 2, top: -6 }, sprout]}>
          <Svg width={14} height={20} viewBox="0 0 14 20">
            <Path d="M7 9 V19" stroke={colors.spoon} strokeWidth={2.4} strokeLinecap="round" />
            <Path
              d="M7 1 C11 1 12 4 12 6 C12 8 10 10 7 10 C4 10 2 8 2 6 C2 4 3 1 7 1 Z"
              fill={colors.spoon}
            />
          </Svg>
        </Animated.View>
        <Animated.Text style={[{ fontSize: 22, opacity: focused ? 1 : 0.6 }, icon]}>
          {emoji}
        </Animated.Text>
      </View>
      <Text
        variant="caption"
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.8}
        className={
          focused
            ? `font-nunito-black text-[11px] ${colors.label}`
            : 'text-[11px] text-muted-foreground'
        }
      >
        {label}
      </Text>
    </Pressable>
  )
}
