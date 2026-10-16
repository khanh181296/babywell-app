import { Trash2 } from 'lucide-react-native'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, View } from 'react-native'

import { dialog } from '@/components/feedback'
import { SubScreen } from '@/components/layout/sub-screen'
import { Button, Card, Icon, Input, Switch, Text } from '@/components/ui'
import { type Member, useKitchenStore } from '@/features/kitchen'
import { Chip, DIET_TAGS, type DietTag } from '@/features/recipes'
import { cn } from '@/lib/utils'

const AVATARS = ['👩', '👨', '👧', '👦', '👵', '👴', '🧒', '👶', '🧑', '🐶']

export default function HouseholdScreen() {
  const { t } = useTranslation()
  const members = useKitchenStore((state) => state.members)
  const [draft, setDraft] = useState<Member | null>(null)

  const startNew = () =>
    setDraft({
      id: `m${Date.now()}`,
      name: '',
      emoji: AVATARS[members.length % AVATARS.length]!,
      avoid: [],
      noSpicy: false,
    })

  const remove = async (member: Member) => {
    const confirmed = await dialog.confirm({
      title: t('household.deleteConfirm', { name: member.name }),
      confirmLabel: t('household.delete'),
      destructive: true,
    })
    if (confirmed) useKitchenStore.getState().removeMember(member.id)
  }

  if (draft) {
    const toggle = (tag: DietTag) =>
      setDraft({
        ...draft,
        avoid: draft.avoid.includes(tag)
          ? draft.avoid.filter((item) => item !== tag)
          : [...draft.avoid, tag],
      })
    return (
      <SubScreen title={t('household.add')}>
        <View className="flex-row flex-wrap gap-2">
          {AVATARS.map((emoji) => (
            <Pressable
              key={emoji}
              accessibilityRole="button"
              onPress={() => setDraft({ ...draft, emoji })}
              className={cn(
                'size-12 items-center justify-center rounded-full border-2',
                draft.emoji === emoji
                  ? 'border-primary bg-secondary'
                  : 'border-transparent bg-muted',
              )}
            >
              <Text className="text-2xl">{emoji}</Text>
            </Pressable>
          ))}
        </View>
        <Input
          label={t('household.name')}
          value={draft.name}
          onChangeText={(name) => setDraft({ ...draft, name })}
        />
        <Text variant="label">{t('household.avoid')}</Text>
        <View className="flex-row flex-wrap gap-2">
          {DIET_TAGS.map((tag) => (
            <Chip
              key={tag}
              label={t(`diet.tags.${tag}`)}
              selected={draft.avoid.includes(tag)}
              onPress={() => toggle(tag)}
            />
          ))}
        </View>
        <Card className="flex-row items-center gap-3 px-4 py-3">
          <Text className="flex-1">🌶️ {t('household.noSpicy')}</Text>
          <Switch
            value={draft.noSpicy}
            onValueChange={(noSpicy) => setDraft({ ...draft, noSpicy })}
          />
        </Card>
        <Button
          size="lg"
          label={t('common.save')}
          disabled={!draft.name.trim()}
          onPress={() => {
            useKitchenStore.getState().saveMember({ ...draft, name: draft.name.trim() })
            setDraft(null)
          }}
        />
        <Button variant="ghost" label={t('common.cancel')} onPress={() => setDraft(null)} />
      </SubScreen>
    )
  }

  return (
    <SubScreen title={t('household.title')} subtitle={t('household.hint')}>
      {members.length === 0 && (
        <View className="items-center gap-2 rounded-xl bg-muted p-6">
          <Text className="text-5xl">👨‍👩‍👧‍👦</Text>
          <Text tone="muted">{t('household.empty')}</Text>
        </View>
      )}
      {members.map((member) => (
        <Pressable
          key={member.id}
          accessibilityRole="button"
          onPress={() => setDraft(member)}
          className="flex-row items-center gap-3 rounded-xl border border-border bg-card p-4 active:scale-[0.98]"
        >
          <Text className="text-3xl">{member.emoji}</Text>
          <View className="flex-1">
            <Text variant="h3">{member.name}</Text>
            <Text variant="caption" tone="muted" numberOfLines={2}>
              {[...member.avoid.map((tag) => t(`diet.tags.${tag}`)), member.noSpicy ? `🌶️✗` : null]
                .filter(Boolean)
                .join(' · ') || '✓'}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('household.delete')}
            hitSlop={10}
            onPress={() => remove(member)}
          >
            <Icon as={Trash2} size={20} color="muted-foreground" />
          </Pressable>
        </Pressable>
      ))}
      <Button size="lg" label={`＋ ${t('household.add')}`} onPress={startNew} />
    </SubScreen>
  )
}
