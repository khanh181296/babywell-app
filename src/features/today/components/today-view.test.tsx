import { screen, userEvent } from '@testing-library/react-native'

import { useKitchenStore } from '@/features/kitchen'
import { renderScreen } from '@/test/render'

import { TodayView } from './today-view'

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
    await userEvent.setup().press(screen.getByRole('button', { name: /Breakfast/ }))
    expect(screen.getByText(/No dish matches/)).toBeTruthy()
  })

  it('offers a rewarded ad when free spins run out', async () => {
    useKitchenStore.setState({
      spins: { day: new Date().toISOString().slice(0, 10), used: 99, bonus: 0 },
    })
    await renderScreen(<TodayView />)
    expect(screen.getByText(/Watch a short ad/)).toBeTruthy()
  })
})
