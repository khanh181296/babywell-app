import { SafeAreaView } from 'react-native-safe-area-context'

import { TodayView } from '@/features/today'

export default function TodayScreen() {
  return (
    <SafeAreaView edges={['top', 'left', 'right']} className="flex-1 bg-background">
      <TodayView />
    </SafeAreaView>
  )
}
