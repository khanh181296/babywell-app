import { router } from 'expo-router'
import { ArrowLeft } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { Pressable, ScrollView, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { Icon, Text } from '@/components/ui'

/** Stack screen with a round back button, title and scrollable body */
export function SubScreen({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string
  subtitle?: string
  children: React.ReactNode
  footer?: React.ReactNode
}) {
  const { t } = useTranslation()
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
        <Text variant="h2" className="flex-1" numberOfLines={1}>
          {title}
        </Text>
      </View>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="gap-4 px-5 pb-10 pt-4"
      >
        {subtitle ? <Text tone="muted">{subtitle}</Text> : null}
        {children}
      </ScrollView>
      {footer}
    </SafeAreaView>
  )
}
