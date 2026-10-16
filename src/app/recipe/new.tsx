import { router, useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, View } from 'react-native'

import { toast } from '@/components/feedback'
import { SubScreen } from '@/components/layout/sub-screen'
import { Button, Card, Input, Switch, Text } from '@/components/ui'
import {
  Chip,
  type Cuisine,
  CUISINE_STYLE,
  CUISINES,
  getRecipe,
  type Meal,
  MEALS,
  type Recipe,
  useCustomRecipes,
} from '@/features/recipes'
import { cn } from '@/lib/utils'

const EMOJIS = [
  '🍲',
  '🍜',
  '🍛',
  '🍚',
  '🍳',
  '🥘',
  '🍝',
  '🥗',
  '🍗',
  '🥩',
  '🐟',
  '🍤',
  '🥟',
  '🌮',
  '🍔',
  '🍕',
  '🥪',
  '🥞',
  '🍰',
  '🥭',
  '🍢',
  '🥬',
  '🍄',
  '🍱',
]

const lines = (value: string) =>
  value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)

export default function NewRecipeScreen() {
  const { t } = useTranslation()
  const { id } = useLocalSearchParams<{ id?: string }>()
  const existing = id ? getRecipe(id) : undefined

  const [name, setName] = useState(existing?.name.en ?? '')
  const [emoji, setEmoji] = useState(existing?.emoji ?? EMOJIS[0]!)
  const [cuisine, setCuisine] = useState<Cuisine>(existing?.cuisine ?? 'vietnamese')
  const [meals, setMeals] = useState<Meal[]>(existing?.meals ?? ['lunch', 'dinner'])
  const [minutes, setMinutes] = useState(String(existing?.minutes ?? 30))
  const [ingredients, setIngredients] = useState(existing?.customIngredients?.join('\n') ?? '')
  const [steps, setSteps] = useState(existing?.steps.map((step) => step.text.en).join('\n') ?? '')
  const [vegetarian, setVegetarian] = useState(existing?.vegetarian ?? false)
  const [spicy, setSpicy] = useState(existing?.spicy ?? false)

  const toggleMeal = (meal: Meal) =>
    setMeals(meals.includes(meal) ? meals.filter((item) => item !== meal) : [...meals, meal])

  const save = () => {
    if (!name.trim()) return toast.error(t('newRecipe.nameRequired'))
    if (!meals.length) return toast.error(t('newRecipe.mealRequired'))
    const recipe: Recipe = {
      id: existing?.id ?? `custom-${Date.now()}`,
      custom: true,
      cuisine,
      emoji,
      name: { en: name.trim() },
      description: { en: '' },
      meals,
      type: 'main',
      vegetarian,
      spicy,
      minutes: Math.max(1, Number.parseInt(minutes, 10) || 30),
      difficulty: 1,
      servings: 2,
      ingredients: [],
      customIngredients: lines(ingredients),
      steps: lines(steps).map((text) => ({ text: { en: text } })),
    }
    useCustomRecipes.getState().save(recipe)
    router.back()
  }

  return (
    <SubScreen title={existing ? t('newRecipe.editTitle') : t('newRecipe.title')}>
      <Input
        label={t('newRecipe.name')}
        placeholder={t('newRecipe.namePlaceholder')}
        value={name}
        onChangeText={setName}
        testID="new-recipe-name"
      />

      <Text variant="label">{t('newRecipe.emoji')}</Text>
      <View className="flex-row flex-wrap gap-2">
        {EMOJIS.map((item) => (
          <Pressable
            key={item}
            accessibilityRole="button"
            accessibilityState={{ selected: emoji === item }}
            onPress={() => setEmoji(item)}
            className={cn(
              'size-12 items-center justify-center rounded-xl border-2',
              emoji === item ? 'border-primary bg-secondary' : 'border-transparent bg-muted',
            )}
          >
            <Text className="text-2xl">{item}</Text>
          </Pressable>
        ))}
      </View>

      <Text variant="label">{t('newRecipe.cuisine')}</Text>
      <View className="flex-row flex-wrap gap-2">
        {CUISINES.map((item) => (
          <Chip
            key={item}
            emoji={CUISINE_STYLE[item].flag}
            label={t(`cuisines.${item}`)}
            selected={cuisine === item}
            onPress={() => setCuisine(item)}
          />
        ))}
      </View>

      <Text variant="label">{t('newRecipe.meals')}</Text>
      <View className="flex-row flex-wrap gap-2">
        {MEALS.map((meal) => (
          <Chip
            key={meal}
            label={t(`meals.${meal}`)}
            selected={meals.includes(meal)}
            onPress={() => toggleMeal(meal)}
          />
        ))}
      </View>

      <Input
        label={t('newRecipe.minutes')}
        keyboardType="number-pad"
        value={minutes}
        onChangeText={setMinutes}
      />
      <Input
        label={t('newRecipe.ingredients')}
        hint={t('newRecipe.ingredientsHint')}
        multiline
        value={ingredients}
        onChangeText={setIngredients}
      />
      <Input
        label={t('newRecipe.steps')}
        hint={t('newRecipe.stepsHint')}
        multiline
        value={steps}
        onChangeText={setSteps}
      />

      <Card>
        <View className="flex-row items-center gap-3 px-4 py-3">
          <Text className="flex-1">🥬 {t('newRecipe.vegetarian')}</Text>
          <Switch value={vegetarian} onValueChange={setVegetarian} />
        </View>
        <View className="flex-row items-center gap-3 border-t border-border px-4 py-3">
          <Text className="flex-1">🌶️ {t('newRecipe.spicy')}</Text>
          <Switch value={spicy} onValueChange={setSpicy} />
        </View>
      </Card>

      <Button size="lg" label={t('newRecipe.save')} onPress={save} testID="new-recipe-save" />
    </SubScreen>
  )
}
