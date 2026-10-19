import { router } from 'expo-router'
import { ArrowLeft, Plus, Search } from 'lucide-react-native'
import { useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, ScrollView, TextInput, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { dialog } from '@/components/feedback'
import { Button, Checkbox, Icon, Text } from '@/components/ui'
import { useKitchenStore } from '@/features/kitchen'
import { allIngredients, getIngredient, useRecipeText } from '@/features/recipes'
import { useThemeColors } from '@/lib/theme'

/** Lowercase without accents, so "ca chua" finds "Cà chua" */
const fold = (value: string) =>
  value.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd').toLowerCase()

const MAX_SUGGESTIONS = 8
/** Everyday items offered before the user types anything */
const QUICK_ADD = [
  'egg',
  'tomato',
  'onion',
  'garlic',
  'scallion',
  'pork',
  'chicken',
  'tofu',
  'cabbage',
  'carrot',
  'milk',
  'fish',
]

const GROUP_ORDER = ['protein', 'vegetable', 'staple', 'dairy', 'seasoning'] as const

export default function ShoppingScreen() {
  const { t } = useTranslation()
  const { ingredientName, amount } = useRecipeText()
  const shopping = useKitchenStore((state) => state.shopping)
  const { toggleShopping, clearCheckedShopping, clearShopping, addToShopping } =
    useKitchenStore.getState()
  const { colors } = useThemeColors()
  const [query, setQuery] = useState('')
  const search = fold(query.trim())
  const matches = (id: string) => {
    const ingredient = getIngredient(id)
    const names = [ingredientName(id), ...Object.values(ingredient?.name ?? {})]
    return names.some((name) => name && fold(name).includes(search))
  }

  const inputRef = useRef<TextInput>(null)
  const suggestions = useMemo(() => {
    const listed = new Set(shopping.map((item) => item.ingredientId))
    if (!search)
      return QUICK_ADD.filter((id) => !listed.has(id) && getIngredient(id))
        .map((id) => getIngredient(id)!)
        .slice(0, MAX_SUGGESTIONS)
    return allIngredients()
      .filter((item) => !listed.has(item.id) && matches(item.id))
      .slice(0, MAX_SUGGESTIONS)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, shopping, ingredientName])

  const add = (ingredientId: string) => {
    addToShopping([{ ingredientId, unit: 'toTaste', amount: null }])
    setQuery('')
  }

  const sorted = shopping
    .filter((item) => !search || matches(item.ingredientId))
    .sort(
      (a, b) =>
        Number(a.checked) - Number(b.checked) ||
        GROUP_ORDER.indexOf(getIngredient(a.ingredientId)?.group ?? 'seasoning') -
          GROUP_ORDER.indexOf(getIngredient(b.ingredientId)?.group ?? 'seasoning'),
    )
  const hasChecked = shopping.some((item) => item.checked)

  const clearAll = async () => {
    if (
      await dialog.confirm({
        title: t('shopping.clearAll'),
        destructive: true,
        confirmLabel: t('common.clear'),
      })
    ) {
      clearShopping()
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-row items-center gap-3 px-4 pt-2">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('common.back')}
          onPress={() => router.back()}
          className="size-11 items-center justify-center rounded-full bg-muted active:scale-90"
        >
          <Icon as={ArrowLeft} size={22} color="foreground" />
        </Pressable>
        <Text variant="h2" className="flex-1">
          🧺 {t('shopping.title')}
        </Text>
      </View>

      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="gap-4 px-5 pb-10 pt-4"
      >
        <View className="h-12 flex-row items-center gap-2 rounded-full border border-input bg-card px-4">
          <Icon as={Search} size={18} color="muted-foreground" />
          <TextInput
            ref={inputRef}
            value={query}
            onChangeText={setQuery}
            placeholder={t('shopping.search')}
            placeholderTextColor={colors['muted-foreground']}
            returnKeyType="done"
            className="flex-1 font-nunito text-base text-foreground"
            accessibilityLabel={t('shopping.search')}
            testID="shopping-search"
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('shopping.search')}
            hitSlop={8}
            onPress={() =>
              suggestions[0] && search ? add(suggestions[0].id) : inputRef.current?.focus()
            }
            className="-mr-2 size-9 items-center justify-center rounded-full bg-primary active:scale-90"
          >
            <Icon as={Plus} size={18} color="primary-foreground" />
          </Pressable>
        </View>
        {suggestions.length > 0 && (
          <View className="gap-2">
            <Text variant="caption" tone="muted">
              {t(search ? 'shopping.addHint' : 'shopping.quickHint')}
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {suggestions.map((item) => (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  onPress={() => add(item.id)}
                  className="flex-row items-center gap-1 rounded-full bg-secondary px-3 py-2 active:opacity-70"
                >
                  <Icon as={Plus} size={14} color="foreground" />
                  <Text variant="label">{ingredientName(item.id)}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}
        {sorted.length ? (
          <View className="rounded-xl border border-border bg-card">
            {sorted.map((item, index) => (
              <Pressable
                key={item.key}
                onPress={() => toggleShopping(item.key)}
                className={`flex-row items-center gap-3 px-4 py-3.5 ${index ? 'border-t border-border' : ''}`}
              >
                <Checkbox checked={item.checked} onChange={() => toggleShopping(item.key)} />
                <Text
                  className={`flex-1 ${item.checked ? 'text-muted-foreground line-through' : ''}`}
                >
                  {ingredientName(item.ingredientId)}
                </Text>
                <Text variant="label" tone="muted">
                  {amount(item)}
                </Text>
              </Pressable>
            ))}
          </View>
        ) : search ? null : (
          <View className="items-center gap-2 rounded-xl bg-muted p-8">
            <Text className="text-5xl">🧺</Text>
            <Text tone="muted" className="text-center">
              {t('shopping.empty')}
            </Text>
          </View>
        )}
        {hasChecked && (
          <Button
            variant="secondary"
            label={t('shopping.clearChecked')}
            onPress={clearCheckedShopping}
          />
        )}
        {sorted.length > 0 && (
          <Button variant="ghost" label={t('shopping.clearAll')} onPress={clearAll} />
        )}
      </ScrollView>
    </SafeAreaView>
  )
}
