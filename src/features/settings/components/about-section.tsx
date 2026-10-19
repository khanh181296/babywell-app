import * as Application from 'expo-application'
import { router } from 'expo-router'
import { FileText, Info, Lock, Mail, Scale, Server, Trash2 } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'

import { dialog } from '@/components/feedback'
import { Card, Divider, ListItem } from '@/components/ui'
import { Env, isProduction } from '@/lib/env'
import { deleteAllData } from '@/lib/reset'

export function AboutSection() {
  const { t } = useTranslation()
  const version = `${Application.nativeApplicationVersion ?? '-'} (${Application.nativeBuildVersion ?? '-'})`

  const confirmDelete = async () => {
    const confirmed = await dialog.confirm({
      title: t('settings.deleteDataConfirm'),
      message: t('settings.deleteDataMessage'),
      confirmLabel: t('settings.deleteData'),
      destructive: true,
    })
    if (confirmed) await deleteAllData()
  }

  return (
    <>
      <Card>
        <ListItem
          icon={Mail}
          title={`💌 ${t('feedback.title')}`}
          onPress={() => router.push('/feedback')}
        />
      </Card>
      <Card>
        <ListItem
          icon={Lock}
          title={t('settings.privacyPolicy')}
          onPress={() => router.push('/legal/privacy')}
        />
        <Divider className="ml-12" />
        <ListItem
          icon={Scale}
          title={t('settings.terms')}
          onPress={() => router.push('/legal/terms')}
        />
        <Divider className="ml-12" />
        <ListItem
          icon={FileText}
          title={t('settings.licenses')}
          onPress={() => router.push('/licenses')}
        />
        <Divider className="ml-12" />
        <ListItem
          icon={Trash2}
          title={t('settings.deleteData')}
          destructive
          onPress={confirmDelete}
        />
      </Card>
      <Card>
        <ListItem icon={Info} title={t('settings.version')} value={version} />
        {!isProduction && (
          <>
            <Divider className="ml-12" />
            <ListItem icon={Server} title={t('settings.environment')} value={Env.APP_ENV} />
          </>
        )}
      </Card>
    </>
  )
}
