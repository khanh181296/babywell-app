import { ShieldCheck } from 'lucide-react-native'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Divider, ListItem } from '@/components/ui'
import { privacyOptionsRequired, showPrivacyOptions } from '@/lib/ads'

/** Ad consent choices; only shown where the law requires the entry point (e.g. EU). */
export function PrivacyItem() {
  const { t } = useTranslation()
  const [required, setRequired] = useState(false)

  useEffect(() => {
    void privacyOptionsRequired().then(setRequired)
  }, [])

  if (!required) return null

  return (
    <>
      <Divider className="ml-12" />
      <ListItem
        icon={ShieldCheck}
        title={t('settings.privacy')}
        onPress={() => void showPrivacyOptions()}
      />
    </>
  )
}
