import { screen, userEvent } from '@testing-library/react-native'

import RecipeScreen from '@/app/recipe/[id]/index'
import { useKitchenStore } from '@/features/kitchen'
import { renderScreen } from '@/test/render'

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), back: jest.fn() },
  useLocalSearchParams: () => ({ id: 'tomato-egg' }),
}))

describe('RecipeScreen', () => {
  beforeEach(() => useKitchenStore.setState({ shopping: [], favorites: [] }))

  it('renders ingredients and steps', async () => {
    await renderScreen(<RecipeScreen />)
    expect(screen.getByText('Tomato and Egg Stir-Fry')).toBeTruthy()
    expect(screen.getByText('Tomato')).toBeTruthy()
    expect(screen.getByText('Steps')).toBeTruthy()
  })

  it('scales amounts with the servings stepper', async () => {
    await renderScreen(<RecipeScreen />)
    expect(screen.getByText('500 g')).toBeTruthy()
    await userEvent.setup().press(screen.getByLabelText('+1'))
    expect(screen.getByText('750 g')).toBeTruthy()
  })

  it('adds missing ingredients to the shopping list', async () => {
    await renderScreen(<RecipeScreen />)
    await userEvent.setup().press(screen.getByText('Add to shopping list'))
    expect(useKitchenStore.getState().shopping.length).toBe(9)
  })

  it('toggles favorite', async () => {
    await renderScreen(<RecipeScreen />)
    await userEvent.setup().press(screen.getByTestId('favorite-button'))
    expect(useKitchenStore.getState().favorites).toEqual(['tomato-egg'])
  })
})
