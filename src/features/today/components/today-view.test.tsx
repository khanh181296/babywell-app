import { screen, userEvent } from '@testing-library/react-native'

import { useKitchenStore } from '@/features/kitchen'
import { localDateKey } from '@/lib/utils'
import { renderScreen } from '@/test/render'

import { TodayView } from './today-view'

// The daily spin limit only applies to production builds
jest.mock('@/lib/env', () => ({ ...jest.requireActual('@/lib/env'), isProduction: true }))

jest.mock('expo-router', () => ({ router: { push: jest.fn() } }))

describe('TodayView', () => {
  beforeEach(() =>
    useKitchenStore.setState({ cuisines: [], vegetarian: false, quick: false, history: [] }),
  )

  it('shows the wheel and meal question', async () => {
    await renderScreen(<TodayView />)
    expect(screen.getByTestId('spin-button')).toBeTruthy()
    expect(screen.getByText(/What's for (breakfast|lunch|dinner)\?/)).toBeTruthy()
  })

  it('explains when no dish matches the filters', async () => {
    useKitchenStore.setState({ cuisines: ['thai'], vegetarian: true, quick: true })
    await renderScreen(<TodayView />)
    await userEvent.setup().press(screen.getAllByRole('button', { name: /Breakfast$/ })[0]!)
    expect(screen.getByText(/No dish matches/)).toBeTruthy()
  })

  it('offers a rewarded ad when free spins run out', async () => {
    useKitchenStore.setState({
      spins: { day: localDateKey(), used: 99, bonus: 0 },
    })
    await renderScreen(<TodayView />)
    expect(screen.getByText(/Watch a short ad/)).toBeTruthy()
  })
})
