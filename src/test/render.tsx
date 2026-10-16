import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react-native'
import { SafeAreaProvider } from 'react-native-safe-area-context'

import { FeedbackHosts } from '@/components/feedback'
import { i18n } from '@/lib/i18n'

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
}

/** Render a screen with safe area and toast/dialog hosts, in English */
export async function renderScreen(ui: React.ReactElement) {
  await i18n.changeLanguage('en')
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider initialMetrics={metrics}>
        {ui}
        <FeedbackHosts />
      </SafeAreaProvider>
    </QueryClientProvider>,
  )
}
