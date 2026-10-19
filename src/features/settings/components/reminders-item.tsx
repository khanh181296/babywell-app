import { Bell } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { Platform, View } from 'react-native'

import { toast } from '@/components/feedback'
import { Icon, Switch, Text } from '@/components/ui'
import { appReminders, useAppStore } from '@/features/app'
import { disableReminders, enableReminders } from '@/lib/reminders'

export function RemindersItem() {
  const { t } = useTranslation()
  const enabled = useAppStore((state) => state.remindersEnabled)

  if (Platform.OS === 'web') return null

  const toggle = async (value: boolean) => {
    if (!value) {
      useAppStore.getState().setRemindersEnabled(false)
      await disableReminders()
      return
    }
    const granted = await enableReminders(appReminders())
    useAppStore.getState().setRemindersEnabled(granted)
    if (!granted) toast.info(t('settings.remindersDenied'))
  }

  return (
    <View className="min-h-14 flex-row items-center gap-3 px-4 py-3">
      <Icon as={Bell} size={20} color="muted-foreground" />
      <View className="flex-1">
        <Text>{t('settings.reminders')}</Text>
        <Text variant="caption" tone="muted">
          {t('settings.remindersHint')}
        </Text>
      </View>
      <Switch value={enabled} onValueChange={toggle} accessibilityLabel={t('settings.reminders')} />
    </View>
  )
}
