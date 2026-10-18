import { fireEvent, screen } from '@testing-library/react-native'

import WelcomeScreen from '@/app/welcome'
import { useKitchenStore } from '@/features/kitchen'

import { renderScreen } from '../render'

describe('WelcomeScreen', () => {
  beforeEach(() => useKitchenStore.setState({ onboarded: false, exclude: [] }))

  it('walks through language, cuisines and diet, then marks the user onboarded', async () => {
    await renderScreen(<WelcomeScreen />)
    expect(screen.getByText('Welcome to MealSpin')).toBeTruthy()
    await fireEvent.press(screen.getByTestId('welcome-next'))
    expect(screen.getByText('What do you love to eat?')).toBeTruthy()
    await fireEvent.press(screen.getByTestId('welcome-next'))
    await fireEvent.press(screen.getByText('Pork'))
    expect(useKitchenStore.getState().exclude).toContain('pork')
    await fireEvent.press(screen.getByTestId('welcome-next'))
    expect(useKitchenStore.getState().onboarded).toBe(true)
  })
})
