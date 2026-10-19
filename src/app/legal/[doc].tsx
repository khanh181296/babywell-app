import { useLocalSearchParams } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'

import { SubScreen } from '@/components/layout/sub-screen'
import { Text } from '@/components/ui'
import { LEGAL_DOCUMENTS, type LegalDocument, legalText, parseLegal } from '@/features/legal'

export default function LegalScreen() {
  const { t, i18n } = useTranslation()
  const { doc } = useLocalSearchParams<{ doc: string }>()
  const document: LegalDocument = LEGAL_DOCUMENTS.includes(doc as LegalDocument)
    ? (doc as LegalDocument)
    : 'privacy'
  const blocks = parseLegal(legalText(document, i18n.language, t('legal.contactInApp')))
  const title = document === 'privacy' ? t('settings.privacyPolicy') : t('settings.terms')

  return (
    <SubScreen title={title}>
      <View className="gap-3">
        {blocks.map((block, index) => {
          if (block.kind === 'title') return null
          if (block.kind === 'heading')
            return (
              <Text key={index} variant="h3" className="mt-2">
                {block.text}
              </Text>
            )
          if (block.kind === 'note')
            return (
              <Text key={index} variant="caption" tone="muted">
                {block.text}
              </Text>
            )
          if (block.kind === 'bullet')
            return (
              <View key={index} className="flex-row gap-2">
                <Text tone="muted">•</Text>
                <Text className="flex-1 leading-6">{block.text}</Text>
              </View>
            )
          return (
            <Text key={index} className="leading-6">
              {block.text}
            </Text>
          )
        })}
      </View>
    </SubScreen>
  )
}
