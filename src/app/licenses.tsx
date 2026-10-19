import { ChevronDown, ChevronRight } from 'lucide-react-native'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, View } from 'react-native'

import { SubScreen } from '@/components/layout/sub-screen'
import { Card, Divider, Icon, Text } from '@/components/ui'
import { LICENSE_NOTICES as notices } from '@/features/settings'

export default function LicensesScreen() {
  const { t } = useTranslation()
  const [open, setOpen] = useState<string | null>(null)

  return (
    <SubScreen title={t('settings.licenses')} subtitle={t('settings.licensesHint')}>
      <Card>
        {notices.map((notice, index) => {
          const expanded = open === notice.name
          return (
            <View key={notice.name}>
              {index > 0 && <Divider />}
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded }}
                onPress={() => setOpen(expanded ? null : notice.name)}
                className="flex-row items-center gap-3 px-4 py-3 active:opacity-70"
              >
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
                <Icon
                  as={expanded ? ChevronDown : ChevronRight}
                  size={16}
                  color="muted-foreground"
                />
              </Pressable>
              {expanded && (
                <Text selectable variant="caption" tone="muted" className="px-4 pb-4 font-mono">
                  {notice.text}
                </Text>
              )}
            </View>
          )
        })}
      </Card>
    </SubScreen>
  )
}
