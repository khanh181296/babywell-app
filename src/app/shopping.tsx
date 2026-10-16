import { router } from 'expo-router'
import { ArrowLeft } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { Pressable, ScrollView, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { dialog } from '@/components/feedback'
import { Button, Checkbox, Icon, Text } from '@/components/ui'
import { useKitchenStore } from '@/features/kitchen'
import { getIngredient, useRecipeText } from '@/features/recipes'

const GROUP_ORDER = ['protein', 'vegetable', 'staple', 'dairy', 'seasoning'] as const

export default function ShoppingScreen() {
  const { t } = useTranslation()
  const { ingredientName, amount } = useRecipeText()
  const shopping = useKitchenStore((state) => state.shopping)
  const { toggleShopping, clearCheckedShopping, clearShopping } = useKitchenStore.getState()

  const sorted = [...shopping].sort(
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

      <ScrollView contentContainerClassName="gap-4 px-5 pb-10 pt-4">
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
        ) : (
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
