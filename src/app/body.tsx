import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'

import { SubScreen } from '@/components/layout/sub-screen'
import { CountUp, Float } from '@/components/motion'
import { Button, Card, Divider, Input, SegmentedControl, Text } from '@/components/ui'
import {
  ACTIVITIES,
  type Activity,
  ADULT_AGE,
  bmi,
  type BodyProfile,
  cmFromFeetInches,
  dailyCalories,
  feetInchesFromCm,
  type Goal,
  GOALS,
  isTeen,
  isUnsafeGoal,
  isValidProfile,
  kgFromPounds,
  macros,
  mealCalories,
  poundsFromKg,
  type Sex,
  useHealthProfile,
  waterLitres,
} from '@/features/health'
import { Chip, MEALS, useDisplayPrefs } from '@/features/recipes'
import { analytics } from '@/lib/analytics'

const ACTIVITY_EMOJI: Record<Activity, string> = {
  sedentary: '🛋️',
  light: '🚶',
  moderate: '🚴',
  active: '🏃',
  veryActive: '🏋️',
}
const GOAL_EMOJI: Record<Goal, string> = { lose: '🥗', maintain: '⚖️', gain: '💪' }
const MEAL_EMOJI = { breakfast: '🌅', lunch: '☀️', dinner: '🌙' } as const
const BMI_TONE = {
  under: 'text-sky-500',
  normal: 'text-emerald-500',
  over: 'text-amber-500',
  obese: 'text-rose-500',
}

type Draft = {
  sex: Sex
  age: string
  height: string
  heightInches: string
  weight: string
  activity: Activity
  goal: Goal
}

const num = (value: string) => Number(value.replace(',', '.'))

function toDraft(profile: BodyProfile | null, us: boolean): Draft {
  if (!profile)
    return {
      sex: 'female',
      age: '',
      height: '',
      heightInches: '',
      weight: '',
      activity: 'light',
      goal: 'maintain',
    }
  const { feet, inches } = feetInchesFromCm(profile.heightCm)
  return {
    sex: profile.sex,
    age: String(profile.age),
    height: us ? String(feet) : String(Math.round(profile.heightCm)),
    heightInches: us ? String(inches) : '',
    weight: us ? String(Math.round(poundsFromKg(profile.weightKg))) : String(profile.weightKg),
    activity: profile.activity,
    goal: profile.goal,
  }
}

function fromDraft(draft: Draft, us: boolean): Partial<BodyProfile> {
  return {
    sex: draft.sex,
    age: num(draft.age),
    heightCm: us
      ? cmFromFeetInches(num(draft.height), num(draft.heightInches || '0'))
      : num(draft.height),
    weightKg: us ? kgFromPounds(num(draft.weight)) : num(draft.weight),
    activity: draft.activity,
    // Children and teenagers only get the energy they need to grow
    goal: num(draft.age) < ADULT_AGE ? 'maintain' : draft.goal,
  }
}

export default function BodyScreen() {
  const { t } = useTranslation()
  const saved = useHealthProfile((state) => state.profile)
  const us = useDisplayPrefs((state) => state.unitSystem) === 'us'
  const [draft, setDraft] = useState(() => toDraft(saved, us))
  const [editing, setEditing] = useState(!saved)

  const candidate = fromDraft(draft, us)
  const unsafe = isValidProfile(candidate) && isUnsafeGoal(candidate)
  const valid = isValidProfile(candidate) && !unsafe
  const age = num(draft.age)
  const child = age > 0 && age < ADULT_AGE
  const toddler = age > 0 && age < 3

  if (saved && !editing) return <BodyResult profile={saved} onEdit={() => setEditing(true)} />

  const set = (patch: Partial<Draft>) => setDraft({ ...draft, ...patch })

  return (
    <SubScreen title={t('body.title')} subtitle={t('body.hint')}>
      <Text variant="label">{t('body.sex')}</Text>
      <SegmentedControl<Sex>
        options={[
          { value: 'female', label: `👩 ${t('body.female')}` },
          { value: 'male', label: `👨 ${t('body.male')}` },
        ]}
        value={draft.sex}
        onChange={(sex) => set({ sex })}
      />
      <View className="flex-row gap-3">
        <Input
          className="flex-1"
          label={t('body.age')}
          keyboardType="number-pad"
          maxLength={3}
          value={draft.age}
          onChangeText={(age) => set({ age })}
          testID="body-age"
        />
        <Input
          className="flex-1"
          label={us ? t('body.weightLb') : t('body.weightKg')}
          keyboardType="decimal-pad"
          maxLength={5}
          value={draft.weight}
          onChangeText={(weight) => set({ weight })}
          testID="body-weight"
        />
      </View>
      {us ? (
        <View className="flex-row gap-3">
          <Input
            className="flex-1"
            label={t('body.heightFt')}
            keyboardType="number-pad"
            maxLength={1}
            value={draft.height}
            onChangeText={(height) => set({ height })}
          />
          <Input
            className="flex-1"
            label={t('body.heightIn')}
            keyboardType="number-pad"
            maxLength={2}
            value={draft.heightInches}
            onChangeText={(heightInches) => set({ heightInches })}
          />
        </View>
      ) : (
        <Input
          label={t('body.heightCm')}
          keyboardType="number-pad"
          maxLength={3}
          value={draft.height}
          onChangeText={(height) => set({ height })}
          testID="body-height"
        />
      )}

      <Text variant="label">{t('body.activity')}</Text>
      <View className="gap-2">
        {ACTIVITIES.map((activity) => (
          <Chip
            key={activity}
            className="justify-start"
            emoji={ACTIVITY_EMOJI[activity]}
            label={t(`body.activities.${activity}`)}
            selected={draft.activity === activity}
            onPress={() => set({ activity })}
          />
        ))}
      </View>

      {child ? (
        <View className="flex-row items-center gap-3 rounded-xl bg-secondary p-4">
          <Text className="text-3xl">🌱</Text>
          <Text variant="caption" className="flex-1">
            {t('body.growNote')}
          </Text>
        </View>
      ) : (
        <>
          <Text variant="label">{t('body.goal')}</Text>
          <View className="flex-row flex-wrap gap-2">
            {GOALS.map((goal) => (
              <Chip
                key={goal}
                emoji={GOAL_EMOJI[goal]}
                label={t(`body.goals.${goal}`)}
                selected={draft.goal === goal}
                onPress={() => set({ goal })}
              />
            ))}
          </View>
        </>
      )}

      <Button
        size="lg"
        label={t('body.calculate')}
        disabled={!valid}
        testID="body-save"
        onPress={() => {
          if (!isValidProfile(candidate) || unsafe) return
          useHealthProfile.getState().setProfile({
            ...candidate,
            heightCm: Math.round(candidate.heightCm),
            weightKg: Math.round(candidate.weightKg * 10) / 10,
          })
          analytics.track({ name: 'body_profile_saved', child: isTeen(candidate) })
          setEditing(false)
        }}
      />
      {toddler ? (
        <Text variant="caption" tone="destructive" className="text-center">
          {t('body.underThree')}
        </Text>
      ) : unsafe ? (
        <Text variant="caption" tone="destructive" className="text-center">
          {t('body.underweightLose')}
        </Text>
      ) : !valid && (draft.age || draft.height || draft.weight) ? (
        <Text variant="caption" tone="muted" className="text-center">
          {t('body.invalid')}
        </Text>
      ) : null}
      {saved && (
        <Button variant="ghost" label={t('common.cancel')} onPress={() => setEditing(false)} />
      )}
    </SubScreen>
  )
}

function BodyResult({ profile, onEdit }: { profile: BodyProfile; onEdit: () => void }) {
  const { t } = useTranslation()
  const daily = dailyCalories(profile)
  const split = macros(daily)
  const index = bmi(profile)
  const teen = isTeen(profile)

  return (
    <SubScreen title={t('body.title')}>
      <View className="items-center gap-1 rounded-2xl bg-secondary p-6">
        <Float>
          <Text className="text-5xl">{teen ? '🌱' : GOAL_EMOJI[profile.goal]}</Text>
        </Float>
        <Text variant="caption" tone="muted">
          {t('body.dailyLabel')}
        </Text>
        <CountUp
          value={daily}
          className="font-nunito-black text-5xl text-primary"
          testID="body-daily"
        />
        <Text variant="label" tone="muted">
          {t('body.kcalPerDay')}
        </Text>
      </View>

      <Card>
        {MEALS.map((meal, i) => (
          <View key={meal}>
            {i > 0 && <Divider />}
            <View className="flex-row items-center justify-between px-4 py-3.5">
              <Text>
                {MEAL_EMOJI[meal]} {t(`meals.${meal}`)}
              </Text>
              <Text variant="label">≈ {mealCalories(daily, meal)} kcal</Text>
            </View>
          </View>
        ))}
        <Divider />
        <View className="flex-row items-center justify-between px-4 py-3.5">
          <Text>🍎 {t('body.snack')}</Text>
          <Text variant="label">
            ≈ {daily - MEALS.reduce((sum, meal) => sum + mealCalories(daily, meal), 0)} kcal
          </Text>
        </View>
      </Card>

      <View className="flex-row gap-3">
        {(['protein', 'carbs', 'fat'] as const).map((key) => (
          <View key={key} className="flex-1 items-center gap-0.5 rounded-xl bg-card p-3">
            <Text className="text-2xl">
              {key === 'protein' ? '🍗' : key === 'carbs' ? '🍚' : '🥑'}
            </Text>
            <Text variant="h3">{split[key]} g</Text>
            <Text variant="caption" tone="muted">
              {t(`body.${key}`)}
            </Text>
          </View>
        ))}
      </View>

      <View className="flex-row gap-3">
        {teen ? (
          <View className="flex-1 items-center gap-0.5 rounded-xl bg-card p-3">
            <Text className="text-2xl">🌱</Text>
            <Text variant="h3">{t('body.growing')}</Text>
            <Text variant="caption" tone="muted" className="text-center">
              {t('body.growingHint')}
            </Text>
          </View>
        ) : (
          <View className="flex-1 items-center gap-0.5 rounded-xl bg-card p-3">
            <Text variant="caption" tone="muted">
              BMI
            </Text>
            <Text variant="h3" className={BMI_TONE[index.band]}>
              {index.value}
            </Text>
            <Text variant="caption" tone="muted">
              {t(`body.bmi.${index.band}`)}
            </Text>
          </View>
        )}
        <View className="flex-1 items-center gap-0.5 rounded-xl bg-card p-3">
          <Text variant="caption" tone="muted">
            💧 {t('body.water')}
          </Text>
          <Text variant="h3">{waterLitres(profile.weightKg)} L</Text>
          <Text variant="caption" tone="muted">
            {t('body.perDay')}
          </Text>
        </View>
      </View>

      <View className="gap-2 rounded-xl bg-muted p-4">
        <Text variant="label">💡 {t('body.tipsTitle')}</Text>
        {(['plate', 'veg', 'slow'] as const).map((tip) => (
          <Text key={tip} variant="caption" tone="muted">
            • {t(`body.tips.${tip}`)}
          </Text>
        ))}
        {teen && (
          <Text variant="caption" tone="muted">
            • {t('body.growNote')}
          </Text>
        )}
        {profile.goal !== 'maintain' && (
          <Text variant="caption" tone="muted">
            • {t(`body.tips.${profile.goal}`)}
          </Text>
        )}
      </View>

      <Button variant="secondary" label={t('body.edit')} onPress={onEdit} testID="body-edit" />
      <Text variant="caption" tone="muted" className="text-center">
        {t('body.disclaimer')}
      </Text>
    </SubScreen>
  )
}
