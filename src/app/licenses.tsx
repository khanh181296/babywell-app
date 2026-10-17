import { useTranslation } from 'react-i18next'
import { View } from 'react-native'

import { SubScreen } from '@/components/layout/sub-screen'
import { Card, Divider, Text } from '@/components/ui'
import { LICENSE_NOTICES as notices } from '@/features/settings'

export default function LicensesScreen() {
  const { t } = useTranslation()
  return (
    <SubScreen title={t('settings.licenses')} subtitle={t('settings.licensesHint')}>
      <Card>
        {notices.map((notice, index) => (
          <View key={notice.name}>
            {index > 0 && <Divider />}
            <View className="flex-row items-center gap-3 px-4 py-3">
              <Text className="flex-1" numberOfLines={1}>
                {notice.name}
                {notice.version ? (
                  <Text variant="caption" tone="muted">
                    {' '}
                    {notice.version}
                  </Text>
                ) : null}
              </Text>
              <Text variant="caption" tone="muted">
                {notice.license}
              </Text>
            </View>
          </View>
        ))}
      </Card>
    </SubScreen>
  )
}
