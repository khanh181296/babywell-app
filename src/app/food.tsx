import * as Haptics from 'expo-haptics'
import { router, useLocalSearchParams } from 'expo-router'
import { X } from 'lucide-react-native'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert, Pressable, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { dialog, toast } from '@/components/feedback'
import { SubScreen } from '@/components/layout/sub-screen'
import { Confetti, Float } from '@/components/motion'
import { Button, Icon, Input, Text } from '@/components/ui'
import {
  ageMonths,
  allergenOf,
  canOffer,
  chokeOf,
  FOOD_KEYS,
  type FoodKey,
  FOODS,
  fromMonths,
  GROUP_TINT,
  type Reaction,
  REACTION_EMOJI,
  REACTIONS,
  serveIndex,
  stageOf,
  useBabyStore,
} from '@/features/baby'
import { maybeShowInterstitial } from '@/lib/ads'
import { analytics } from '@/lib/analytics'
import { playEffect } from '@/lib/sound'

const STAGE_KEYS = ['start', 'explore', 'family'] as const

/** One food: how to serve it at the baby's age, what to watch for, and its tasting log */
export default function FoodScreen() {
  const { t, i18n } = useTranslation()
  const insets = useSafeAreaInsets()
  const { key } = useLocalSearchParams<{ key?: string }>()
  const food = FOOD_KEYS.includes(key as FoodKey) ? (key as FoodKey) : undefined
  const baby = useBabyStore((state) => state.baby)
  const tastings = useBabyStore((state) => state.tastings)
  const [reaction, setReaction] = useState<Reaction | null>(null)
  const [note, setNote] = useState('')
  const [burst, setBurst] = useState(0)

  if (!food) {
    return (
      <SubScreen title={t('food.missing')}>
        <Button label={t('common.back')} onPress={() => router.back()} />
      </SubScreen>
    )
  }

  const info = FOODS[food]
  const months = baby ? ageMonths(baby.birth) : 6
  const stage = stageOf(months)
  const ready = canOffer(food, months)
  const allergen = allergenOf(food)
  const choke = chokeOf(food)
  const history = tastings.filter((tasting) => tasting.food === food).reverse()
  const when = new Intl.DateTimeFormat(i18n.language, { day: 'numeric', month: 'short' })

  const save = async () => {
    if (!reaction) {
      toast.error(t('food.pickReaction'))
      return
    }
    const first = !history.length
    useBabyStore.getState().log(food, reaction, note)
    analytics.track({ name: 'food_tasted', food, reaction, first })
    setReaction(null)
    setNote('')
    if (reaction === 'reaction') {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)
      // A plain alert with one button: safety advice is not something to cancel
      Alert.alert(t('food.reactionTitle'), t('food.reactionMessage'), [{ text: t('common.ok') }])
      return
    }
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    playEffect(first ? 'sparkle' : 'yum')
    if (first) setBurst((value) => value + 1)
    toast.success(first ? t('food.firstTaste', { name: t(`foods.${food}`) }) : t('food.logged'))
    if (!first) maybeShowInterstitial()
  }

  const remove = async (id: string) => {
    const confirmed = await dialog.confirm({
      title: t('food.removeConfirm'),
      confirmLabel: t('common.delete'),
      destructive: true,
    })
    if (confirmed) useBabyStore.getState().remove(id)
  }

  return (
    <SubScreen
      title={`${info.emoji} ${t(`foods.${food}`)}`}
      footer={
        ready ? (
          <View className="px-5 pt-2" style={{ paddingBottom: insets.bottom + 12 }}>
            <Button label={t('food.save')} onPress={() => void save()} testID="save-tasting" />
          </View>
        ) : undefined
      }
    >
      <View
        className={`h-36 items-center justify-center overflow-hidden rounded-3xl ${GROUP_TINT[info.group]}`}
      >
        {burst > 0 && (
          <Confetti burstKey={String(burst)} emojis={[info.emoji, '✨', '💕', '⭐', '🥄']} />
        )}
        <Float>
          <Text className="text-center text-7xl">{info.emoji}</Text>
        </Float>
      </View>

      {!ready && (
        <View className="gap-1 rounded-2xl bg-warning/20 p-4">
          <Text variant="h3">⏳ {t('food.notYetTitle')}</Text>
          <Text>
            {fromMonths(food) > 6
              ? t('food.notBefore', { count: fromMonths(food) })
              : t('food.solidsFromSix')}
          </Text>
        </View>
      )}

      {/* Foods held back until later (honey, cow's milk) get no serving tips before then */}
      {(ready || fromMonths(food) <= 6) && (
        <View className="gap-2">
          <Text variant="h3">{t('food.howTo')}</Text>
          {STAGE_KEYS.map((key, index) => {
            const current = ready && serveIndex(stage) === index
            return (
              <View
                key={key}
                className={
                  current
                    ? 'gap-0.5 rounded-2xl border-2 border-primary bg-card p-3'
                    : 'gap-0.5 rounded-2xl bg-muted p-3'
                }
              >
                <Text variant="label" tone={current ? 'primary' : 'muted'}>
                  {t(`stages.${key}.title`)}
                  {current ? ` · ${t('food.now')}` : ''}
                </Text>
                <Text>{t(`serve.${info.serve[index]!}`)}</Text>
              </View>
            )
          })}
        </View>
      )}

      {choke && (
        <View className="gap-1 rounded-2xl bg-destructive/10 p-4">
          <Text variant="h3">⚠️ {t('food.chokeTitle')}</Text>
          <Text>{t(`choke.${choke}`)}</Text>
        </View>
      )}

      {allergen && (
        <View className="gap-1 rounded-2xl bg-secondary p-4">
          <Text variant="h3" className="text-secondary-foreground">
            🧪 {t('food.allergenTitle', { name: t(`allergens.${allergen}`) })}
          </Text>
          <Text className="text-secondary-foreground">{t('food.allergenHint')}</Text>
        </View>
      )}

      {ready && (
        <View className="gap-2">
          <Text variant="h3">{t('food.howWasIt')}</Text>
          <View className="flex-row gap-2">
            {REACTIONS.map((value) => (
              <Pressable
                key={value}
                accessibilityRole="button"
                accessibilityState={{ selected: reaction === value }}
                onPress={() => {
                  void Haptics.selectionAsync()
                  playEffect('pop')
                  setReaction(value)
                }}
                testID={`reaction-${value}`}
                className={
                  reaction === value
                    ? 'flex-1 items-center gap-1 rounded-2xl bg-primary/20 p-3'
                    : 'flex-1 items-center gap-1 rounded-2xl bg-muted p-3'
                }
              >
                <Text className={reaction === value ? 'text-3xl' : 'text-2xl'}>
                  {REACTION_EMOJI[value]}
                </Text>
                <Text variant="caption" className="text-center">
                  {t(`reactions.${value}`)}
                </Text>
              </Pressable>
            ))}
          </View>
          <Input
            placeholder={t('food.notePlaceholder')}
            value={note}
            onChangeText={setNote}
            maxLength={120}
          />
        </View>
      )}

      {history.length > 0 && (
        <View className="gap-2">
          <Text variant="h3">{t('food.history', { count: history.length })}</Text>
          {history.map((tasting) => (
            <View
              key={tasting.id}
              className="flex-row items-center gap-3 rounded-2xl border border-border bg-card p-3"
            >
              <Text className="text-xl">{REACTION_EMOJI[tasting.reaction]}</Text>
              <View className="flex-1">
                <Text variant="label">
                  {when.format(tasting.at)} · {t(`reactions.${tasting.reaction}`)}
                </Text>
                {tasting.note ? (
                  <Text variant="caption" tone="muted">
                    {tasting.note}
                  </Text>
                ) : null}
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('common.delete')}
                onPress={() => void remove(tasting.id)}
                hitSlop={6}
                className="size-8 items-center justify-center rounded-full bg-muted active:scale-90"
              >
                <Icon as={X} size={16} color="muted-foreground" />
              </Pressable>
            </View>
          ))}
        </View>
      )}

      <Text variant="caption" tone="muted">
        {t('legalNote')}
      </Text>
    </SubScreen>
  )
}
