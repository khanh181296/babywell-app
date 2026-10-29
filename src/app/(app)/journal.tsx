import { Share as ShareIcon } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'

import { toast } from '@/components/feedback'
import { CountUp } from '@/components/motion'
import { Button, Screen, Text } from '@/components/ui'
import {
  ageMonths,
  ALLERGENS,
  allergenStatus,
  dayKey,
  FOODS,
  REACTION_EMOJI,
  triedFoods,
  useBabyStore,
} from '@/features/baby'
import { analytics } from '@/lib/analytics'
import { shareText } from '@/lib/share'

/** Row colour by how the taste went */
const ROW_TINT = {
  love: 'bg-peach/20',
  ok: 'bg-sky/15',
  dislike: 'bg-muted',
  reaction: 'bg-berry/25',
} as const

/** Days shown in the journal */
const DAYS_SHOWN = 30

export default function JournalScreen() {
  const { t, i18n } = useTranslation()
  const baby = useBabyStore((state) => state.baby)
  const tastings = useBabyStore((state) => state.tastings)
  const day = new Intl.DateTimeFormat(i18n.language, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
  const byDay = new Map<string, typeof tastings>()
  for (const tasting of [...tastings].reverse()) {
    const key = dayKey(tasting.at)
    if (!byDay.has(key) && byDay.size >= DAYS_SHOWN) break
    byDay.set(key, [...(byDay.get(key) ?? []), tasting])
  }

  /** Plain-text summary a parent can send to their doctor or a carer */
  const share = async () => {
    const records = triedFoods(tastings)
    const status = allergenStatus(tastings)
    const flagged = [...records.entries()].filter(([, record]) => record.flagged)
    const notes = tastings
      .filter((tasting) => tasting.reaction === 'reaction')
      .map(
        (tasting) =>
          `• ${new Date(tasting.at).toLocaleDateString(i18n.language)} ${t(`foods.${tasting.food}`)}${tasting.note ? `: ${tasting.note}` : ''}`,
      )
    const lines = [
      t('journal.summaryTitle', { name: baby?.name || t('today.baby') }),
      baby ? t('today.age', { count: ageMonths(baby.birth) }) : '',
      '',
      t('journal.summaryTried', { count: records.size }),
      [...records.keys()].map((food) => t(`foods.${food}`)).join(', '),
      '',
      t('today.allergens'),
      ...ALLERGENS.map(
        (allergen) => `• ${t(`allergens.${allergen}`)}: ${t(`allergenStatus.${status[allergen]}`)}`,
      ),
      ...(flagged.length ? ['', t('journal.summaryReactions'), ...notes] : []),
      '',
      t('journal.summaryFooter'),
    ]
    analytics.track({ name: 'summary_shared' })
    const result = await shareText(lines.filter((line, i, all) => line || all[i - 1]).join('\n'))
    if (result === 'copied') toast.success(t('share.copied'))
    else if (result === 'failed') toast.error(t('share.failed'))
  }

  return (
    <Screen scroll contentClassName="gap-4 pb-8">
      <Text variant="h1">{t('journal.title')}</Text>
      <View className="flex-row gap-3">
        {[
          {
            tint: 'bg-peach/30',
            emoji: '🥄',
            value: tastings.length,
            label: t('journal.tastings'),
          },
          {
            tint: 'bg-mint/30',
            emoji: '🍽️',
            value: triedFoods(tastings).size,
            label: t('journal.foods'),
          },
          {
            tint: 'bg-butter/40',
            emoji: '😍',
            value: [...triedFoods(tastings).values()].filter((record) => record.reaction === 'love')
              .length,
            label: t('journal.loved'),
          },
        ].map((stat) => (
          <View
            key={stat.label}
            className={`flex-1 items-center gap-0.5 rounded-3xl p-3 ${stat.tint}`}
          >
            <Text className="text-2xl">{stat.emoji}</Text>
            <CountUp value={stat.value} className="font-nunito-black text-2xl text-foreground" />
            <Text variant="caption" tone="muted" className="text-center">
              {stat.label}
            </Text>
          </View>
        ))}
      </View>
      <Button
        label={t('journal.share')}
        icon={ShareIcon}
        variant="secondary"
        onPress={() => void share()}
        disabled={!tastings.length}
        testID="share-summary"
      />
      {byDay.size ? (
        [...byDay.entries()].map(([key, items]) => (
          <View key={key} className="gap-2">
            <View className="self-start rounded-full bg-lavender/25 px-3 py-1">
              <Text variant="label">{day.format(items[0]!.at)}</Text>
            </View>
            {items.map((tasting) => (
              <View
                key={tasting.id}
                className={`flex-row items-center gap-3 rounded-2xl p-3 ${ROW_TINT[tasting.reaction]}`}
              >
                <Text className="text-2xl">{FOODS[tasting.food].emoji}</Text>
                <View className="flex-1">
                  <Text variant="label">{t(`foods.${tasting.food}`)}</Text>
                  {tasting.note ? (
                    <Text variant="caption" tone="muted">
                      {tasting.note}
                    </Text>
                  ) : null}
                </View>
                <Text className="text-xl">{REACTION_EMOJI[tasting.reaction]}</Text>
              </View>
            ))}
          </View>
        ))
      ) : (
        <View className="items-center gap-2 rounded-3xl border border-dashed border-border p-8">
          <Text className="text-5xl">📒</Text>
          <Text tone="muted" className="text-center">
            {t('journal.empty')}
          </Text>
        </View>
      )}
    </Screen>
  )
}
