import * as Haptics from 'expo-haptics'
import { router } from 'expo-router'
import { Heart, Refrigerator, ShoppingBasket, Sparkles } from 'lucide-react-native'
import { useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, ScrollView, useWindowDimensions, View } from 'react-native'
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated'

import { toast } from '@/components/feedback'
import { Button, Icon, Text } from '@/components/ui'
import { SPINS_PER_AD, spinsLeft, useKitchenStore } from '@/features/kitchen'
import {
  Chip,
  type Cuisine,
  CUISINE_STYLE,
  CUISINES,
  EmojiTile,
  filterRecipes,
  type Meal,
  mealForHour,
  MEALS,
  type Recipe,
  RecipeMeta,
  useRecipeText,
} from '@/features/recipes'
import { AdBanner, showRewardedAd } from '@/lib/ads'
import { analytics } from '@/lib/analytics'
import { useThemeColors } from '@/lib/theme'
import { entering } from '@/lib/utils'

import { sampleForWheel, seededRandom } from '../sample'
import { SpinWheel, type SpinWheelRef, type WheelSlice } from './spin-wheel'

const MEAL_EMOJI: Record<Meal, string> = { breakfast: '🌅', lunch: '☀️', dinner: '🌙' }
const RECENT_DAYS = 3

const WHEEL_COLORS = {
  light: ['#FFD6C2', '#FFF0B8', '#CDEFD9', '#D3E4FF', '#FFD5E5', '#E6DBFF', '#C9F0EE', '#FFE3C2'],
  dark: ['#6B3B28', '#5E5225', '#2E5641', '#2F4268', '#643248', '#493A6A', '#285A57', '#64462A'],
}

function greetingKey(hour: number) {
  if (hour < 12) return 'morning' as const
  if (hour < 18) return 'afternoon' as const
  return 'evening' as const
}

export function TodayView() {
  const { t } = useTranslation()
  const { scheme } = useThemeColors()
  const { width } = useWindowDimensions()
  const wheelRef = useRef<SpinWheelRef>(null)

  const [now] = useState(() => new Date())
  const [meal, setMealState] = useState<Meal>(() => mealForHour(now.getHours(), now.getMinutes()))
  const cuisines = useKitchenStore((state) => state.cuisines)
  const vegetarian = useKitchenStore((state) => state.vegetarian)
  const quick = useKitchenStore((state) => state.quick)
  const history = useKitchenStore((state) => state.history)
  const spins = useKitchenStore((state) => state.spins)
  const { consumeSpin, addBonusSpins } = useKitchenStore.getState()

  const candidates = useMemo(
    () => filterRecipes({ meal, cuisines, vegetarian, maxMinutes: quick ? 30 : undefined }),
    [meal, cuisines, vegetarian, quick],
  )
  const recent = useMemo(() => {
    const since = now.getTime() - RECENT_DAYS * 24 * 60 * 60 * 1000
    return history.filter((entry) => entry.at >= since).map((entry) => entry.recipeId)
  }, [history, now])

  const [seed, setSeed] = useState(1)
  const wheel = useMemo(
    () => sampleForWheel(candidates, recent, 8, seededRandom(seed)),
    [candidates, recent, seed],
  )
  const [spinning, setSpinning] = useState(false)
  const [result, setResult] = useState<Recipe | null>(null)

  // Changing a filter shows a fresh wheel without the previous result
  const setMeal = (value: Meal) => {
    setMealState(value)
    setResult(null)
  }
  const setCuisines = (value: Cuisine[]) => {
    useKitchenStore.getState().setCuisines(value)
    setResult(null)
  }
  const setVegetarian = (value: boolean) => {
    useKitchenStore.getState().setVegetarian(value)
    setResult(null)
  }
  const setQuick = (value: boolean) => {
    useKitchenStore.getState().setQuick(value)
    setResult(null)
  }

  const palette = WHEEL_COLORS[scheme]
  const slices: WheelSlice[] = wheel.map((recipe, index) => ({
    key: recipe.id,
    emoji: recipe.emoji,
    color: palette[index % palette.length]!,
  }))

  const left = spinsLeft(spins)

  const spin = () => {
    if (spinning || !candidates.length) return
    if (!consumeSpin()) return
    const nextSeed = Math.floor(Math.random() * 2 ** 31)
    const next = sampleForWheel(candidates, recent, 8, seededRandom(nextSeed))
    const index = Math.floor(Math.random() * next.length)
    setResult(null)
    setSpinning(true)
    setSeed(nextSeed)
    // Let the new wheel render before it starts turning
    setTimeout(() => wheelRef.current?.spinTo(index), 60)
    analytics.track({ name: 'wheel_spin', meal })
  }

  const onSpinEnd = (index: number) => {
    setSpinning(false)
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    setResult(wheel[index] ?? null)
  }

  const watchAd = async () => {
    const earned = await showRewardedAd()
    if (earned) {
      addBonusSpins(SPINS_PER_AD)
      analytics.track({ name: 'rewarded_spins' })
    } else {
      toast.info(t('today.adUnavailable'))
    }
  }

  const toggleCuisine = (cuisine: Cuisine) =>
    setCuisines(
      cuisines.includes(cuisine)
        ? cuisines.filter((item) => item !== cuisine)
        : [...cuisines, cuisine],
    )

  const wheelSize = Math.min(width - 64, 320)

  return (
    <ScrollView contentContainerClassName="gap-5 pb-8 pt-2" showsVerticalScrollIndicator={false}>
      <View className="gap-1 px-5">
        <Text tone="muted">{t(`today.greeting.${greetingKey(now.getHours())}`)} 👋</Text>
        <Text variant="h1">{t(`today.question.${meal}`)}</Text>
      </View>

      <View className="flex-row gap-2 px-5">
        {MEALS.map((item) => (
          <Chip
            key={item}
            className="flex-1 justify-center px-2"
            emoji={MEAL_EMOJI[item]}
            label={t(`meals.${item}`)}
            selected={meal === item}
            onPress={() => setMeal(item)}
          />
        ))}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="gap-2 px-5"
      >
        <Chip
          label={t('cuisines.all')}
          emoji="🌏"
          selected={!cuisines.length}
          onPress={() => setCuisines([])}
        />
        {CUISINES.map((cuisine) => (
          <Chip
            key={cuisine}
            label={t(`cuisines.${cuisine}`)}
            emoji={CUISINE_STYLE[cuisine].flag}
            selected={cuisines.includes(cuisine)}
            onPress={() => toggleCuisine(cuisine)}
          />
        ))}
      </ScrollView>

      <View className="flex-row gap-2 px-5">
        <Chip
          label={t('today.vegetarian')}
          emoji="🥬"
          selected={vegetarian}
          onPress={() => setVegetarian(!vegetarian)}
        />
        <Chip
          label={t('today.quick')}
          emoji="⚡"
          selected={quick}
          onPress={() => setQuick(!quick)}
        />
      </View>

      {candidates.length ? (
        <View className="items-center gap-4 px-5">
          <SpinWheel ref={wheelRef} slices={slices} size={wheelSize} onSpinEnd={onSpinEnd} />

          {left > 0 ? (
            <Button
              size="lg"
              className="w-full"
              icon={Sparkles}
              label={result ? t('today.spinAgain') : t('today.spin')}
              loading={spinning}
              onPress={spin}
              testID="spin-button"
            />
          ) : (
            <Button
              size="lg"
              variant="secondary"
              className="w-full"
              label={`🎬 ${t('today.watchAd', { count: SPINS_PER_AD })}`}
              onPress={watchAd}
            />
          )}
          <Text variant="caption" tone="muted">
            {left > 0 ? t('today.spinsLeft', { count: left }) : t('today.outOfSpins')}
          </Text>
        </View>
      ) : (
        <View className="mx-5 items-center gap-2 rounded-xl bg-muted p-6">
          <Text className="text-4xl">🤔</Text>
          <Text tone="muted" className="text-center">
            {t('today.noMatch')}
          </Text>
        </View>
      )}

      {result && <ResultCard recipe={result} />}
      {!result && !spinning && candidates.length > 0 && (
        <Text tone="muted" className="px-8 text-center">
          {t('today.tapToSpin')}
        </Text>
      )}

      <View className="gap-3 px-5">
        <Shortcut
          icon={Refrigerator}
          emoji="🧊"
          title={t('today.fridgeTitle')}
          subtitle={t('today.fridgeSubtitle')}
          onPress={() => router.push('/fridge')}
        />
        <ShoppingShortcut />
      </View>

      <AdBanner />
    </ScrollView>
  )
}

function ResultCard({ recipe }: { recipe: Recipe }) {
  const { t } = useTranslation()
  const { text } = useRecipeText()
  const isFavorite = useKitchenStore((state) => state.favorites.includes(recipe.id))

  return (
    <Animated.View entering={entering(ZoomIn.springify().damping(14))} className="mx-5">
      <View className="gap-4 rounded-2xl border-2 border-primary bg-card p-5">
        <View className="flex-row items-center gap-4">
          <EmojiTile emoji={recipe.emoji} cuisine={recipe.cuisine} size={84} />
          <View className="flex-1 gap-1">
            <Text variant="caption" tone="primary">
              {CUISINE_STYLE[recipe.cuisine].flag} {t(`cuisines.${recipe.cuisine}`)}
            </Text>
            <Text variant="h2">{text(recipe.name)}</Text>
            <RecipeMeta recipe={recipe} />
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t(isFavorite ? 'recipe.favoriteRemoved' : 'recipe.favoriteAdded')}
            hitSlop={10}
            onPress={() => {
              void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
              useKitchenStore.getState().toggleFavorite(recipe.id)
            }}
          >
            <Icon as={Heart} size={26} color={isFavorite ? 'destructive' : 'muted-foreground'} />
          </Pressable>
        </View>
        <Text tone="muted">{text(recipe.description)}</Text>
        <Button label={t('today.seeRecipe')} onPress={() => router.push(`/recipe/${recipe.id}`)} />
      </View>
    </Animated.View>
  )
}

function Shortcut({
  emoji,
  title,
  subtitle,
  onPress,
}: {
  icon: typeof Refrigerator
  emoji: string
  title: string
  subtitle: string
  onPress: () => void
}) {
  return (
    <Animated.View entering={entering(FadeInDown)}>
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        className="flex-row items-center gap-4 rounded-xl border border-border bg-card p-4 active:scale-[0.98]"
      >
        <View className="size-14 items-center justify-center rounded-xl bg-secondary">
          <Text className="text-3xl">{emoji}</Text>
        </View>
        <View className="flex-1">
          <Text variant="h3">{title}</Text>
          <Text variant="caption" tone="muted">
            {subtitle}
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  )
}

function ShoppingShortcut() {
  const { t } = useTranslation()
  const count = useKitchenStore((state) => state.shopping.filter((item) => !item.checked).length)
  return (
    <Shortcut
      icon={ShoppingBasket}
      emoji="🧺"
      title={t('today.shoppingTitle')}
      subtitle={t('today.shoppingSubtitle', { count })}
      onPress={() => router.push('/shopping')}
    />
  )
}
