import { FlexWidget, TextWidget } from 'react-native-android-widget'

type Props = { title: string; emoji: string; name: string; hint: string }

/** Home screen widget (Android). Uses the widget primitives, not React Native views. */
export function TodayWidget({ title, emoji, name, hint }: Props) {
  return (
    <FlexWidget
      clickAction="OPEN_APP"
      style={{
        height: 'match_parent',
        width: 'match_parent',
        backgroundColor: '#FFF4EA',
        borderRadius: 24,
        padding: 14,
        flexDirection: 'row',
        alignItems: 'center',
        flexGap: 12,
      }}
    >
      <FlexWidget
        style={{
          height: 64,
          width: 64,
          borderRadius: 18,
          backgroundColor: '#FFD6C2',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <TextWidget text={emoji} style={{ fontSize: 34 }} />
      </FlexWidget>
      <FlexWidget style={{ flex: 1, flexDirection: 'column', flexGap: 2 }}>
        <TextWidget text={title} style={{ fontSize: 12, color: '#FF6B4A', fontWeight: '700' }} />
        <TextWidget
          text={name}
          maxLines={2}
          style={{ fontSize: 17, color: '#402C20', fontWeight: '800' }}
        />
        <TextWidget text={hint} style={{ fontSize: 12, color: '#927462' }} />
      </FlexWidget>
    </FlexWidget>
  )
}
