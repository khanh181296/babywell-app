import * as Haptics from 'expo-haptics'
import { router } from 'expo-router'
import { RefreshCw, ShoppingBasket, Sparkles } from 'lucide-react-native'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, ScrollView, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { toast } from '@/components/feedback'
import { Button, Icon, Text } from '@/components/ui'
import { KcalBar, mealFit, useDailyTarget } from '@/features/health'
import { activeExclusions, type PlanDay, useKitchenStore } from '@/features/kitchen'
import { generatePlan, planRecipeIds } from '@/features/plan'
import {
  EmojiTile,
  estimateCalories,
  filterRecipes,
  getRecipe,
  type Meal,
  MEALS,
  scaleAmount,
  useRecipeText,
} from '@/features/recipes'
import { analytics } from '@/lib/analytics'
import { useLanguage } from '@/lib/i18n'
import { useToday } from '@/lib/utils'

const MEAL_EMOJI: Record<Meal, string> = { breakfast: '🌅', lunch: '☀️', dinner: '🌙' }

const pickRandom = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)]

export default function PlanScreen() {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const plan = useKitchenStore((state) => state.plan)
  const target = useDailyTarget()
  const today = useToday()
  // Keep only today and the days ahead
  const days = useMemo(() => plan.filter((day) => day.date >= today), [plan, today])

  const filter = () => {
    const state = useKitchenStore.getState()
    return { cuisines: state.cuisines, vegetarian: state.vegetarian, ...activeExclusions(state) }
  }

  const generate = () => {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    useKitchenStore.getState().setPlan(generatePlan(new Date(), filter(), 7, Math.random, target))
    analytics.track({ name: 'plan_generated', target: Boolean(target) })
  }

  const swap = (day: PlanDay, meal: Meal) => {
    const used = new Set(planRecipeIds(days))
    const sameDay = new Set(MEALS.map((item) => day[item]))
    const options = filterRecipes({ ...filter(), meal }).filter((recipe) => !sameDay.has(recipe.id))
    const unused = options.filter((recipe) => !used.has(recipe.id))
    const pick = pickRandom(unused.length ? unused : options)
    if (!pick) return
    void Haptics.selectionAsync()
    useKitchenStore.getState().setPlanSlot(day.date, meal, pick.id)
  }

  const addAll = () => {
    const items = planRecipeIds(days).flatMap((id) => {
      const recipe = getRecipe(id)
      return recipe
        ? recipe.ingredients.map((item) => ({
            ingredientId: item.id,
            unit: item.unit,
            amount: scaleAmount(item.amount, recipe.servings, 2),
          }))
        : []
    })
    const count = useKitchenStore.getState().addToShopping(items)
    toast.success(t('recipe.addedToShopping', { count }))
    router.push('/shopping')
  }

  const formatDay = (date: string) =>
    new Intl.DateTimeFormat(language, { weekday: 'long', day: 'numeric', month: 'short' }).format(
      new Date(`${date}T12:00:00`),
    )

  return (
    <SafeAreaView edges={['top', 'left', 'right']} className="flex-1 bg-background">
      <ScrollView contentContainerClassName="gap-4 px-5 pb-10 pt-2">
        <Text variant="h1">{t('plan.title')}</Text>
        <Text tone="muted">{t('plan.subtitle')}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/body')}
          className="flex-row items-center gap-3 rounded-xl bg-secondary p-3 active:opacity-70"
        >
          <Text className="text-2xl">🎯</Text>
          <Text variant="label" className="flex-1">
            {target ? t('body.shortcutTarget', { count: target }) : t('body.shortcutSubtitle')}
          </Text>
          <Text tone="primary">›</Text>
        </Pressable>

        {days.length === 0 ? (
          <View className="items-center gap-4 rounded-2xl bg-secondary p-8">
            <Text className="text-6xl">📅</Text>
            <Button
              size="lg"
              icon={Sparkles}
              label={t('plan.generate')}
              onPress={generate}
              testID="plan-generate"
            />
          </View>
        ) : (
          <>
            <View className="flex-row gap-2">
              <Button
                className="flex-1"
                variant="secondary"
                icon={RefreshCw}
                label={t('plan.regenerate')}
                onPress={generate}
              />
            </View>
            {days.map((day) => (
              <View key={day.date} className="gap-2 rounded-2xl border border-border bg-card p-4">
                <Text variant="h3" className="capitalize">
                  {day.date === today ? `⭐ ${t('plan.today')} · ` : ''}
                  {formatDay(day.date)}
                </Text>
                <DayCalories kcal={dayCalories(day)} target={target} />
                {MEALS.map((meal) => (
                  <PlanSlot key={meal} day={day} meal={meal} onSwap={() => swap(day, meal)} />
                ))}
              </View>
            ))}
            <Button icon={ShoppingBasket} label={t('plan.addAll')} onPress={addAll} />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  )
}

function DayCalories({ kcal, target }: { kcal: number; target: number | null }) {
  const { t } = useTranslation()
  if (!target)
    return (
      <Text variant="caption" tone="muted">
        🔥 {t('plan.dayKcal', { count: kcal })}
      </Text>
    )
  return (
    <View className="gap-1.5">
      <Text variant="caption" tone="muted">
        🔥 {t('plan.dayOfTarget', { count: kcal, target })}
      </Text>
      <KcalBar value={kcal} budget={target} level={mealFit(kcal, target)} />
    </View>
  )
}

/** Estimated kcal for one serving of each planned meal */
function dayCalories(day: PlanDay) {
  return MEALS.reduce((total, meal) => {
    const recipe = day[meal] ? getRecipe(day[meal]!) : undefined
    return total + ((recipe && estimateCalories(recipe)) || 0)
  }, 0)
}

function PlanSlot({ day, meal, onSwap }: { day: PlanDay; meal: Meal; onSwap: () => void }) {
  const { t } = useTranslation()
  const { text, duration } = useRecipeText()
  const recipe = day[meal] ? getRecipe(day[meal]!) : undefined
  if (!recipe) return null
  return (
    <View className="flex-row items-center gap-3">
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push(`/recipe/${recipe.id}`)}
        className="flex-1 flex-row items-center gap-3 active:opacity-70"
      >
        <EmojiTile emoji={recipe.emoji} cuisine={recipe.cuisine} size={48} recipeId={recipe.id} />
        <View className="flex-1">
          <Text variant="caption" tone="muted">
            {MEAL_EMOJI[meal]} {t(`meals.${meal}`)} · {duration(recipe.minutes)}
            {estimateCalories(recipe) ? ` · ≈${estimateCalories(recipe)} kcal` : ''}
          </Text>
          <Text variant="label" numberOfLines={1}>
            {text(recipe.name)}
          </Text>
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('plan.swap')}
        hitSlop={8}
        onPress={onSwap}
        className="size-10 items-center justify-center rounded-full bg-muted active:scale-90"
      >
        <Icon as={RefreshCw} size={18} color="muted-foreground" />
      </Pressable>
    </View>
  )
}
