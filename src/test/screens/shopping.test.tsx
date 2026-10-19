import { screen, userEvent } from '@testing-library/react-native'

import ShoppingScreen from '@/app/shopping'
import { useKitchenStore } from '@/features/kitchen'
import { renderScreen } from '@/test/render'

jest.mock('expo-router', () => ({ router: { back: jest.fn() } }))

describe('ShoppingScreen', () => {
  it('shows an empty state', async () => {
    useKitchenStore.setState({ shopping: [] })
    await renderScreen(<ShoppingScreen />)
    expect(screen.getByText(/Your list is empty/)).toBeTruthy()
  })

  it('checks items and removes checked ones', async () => {
    useKitchenStore.setState({
      shopping: [
        { key: 'egg:piece', ingredientId: 'egg', amount: 4, unit: 'piece', checked: false },
        { key: 'tomato:g', ingredientId: 'tomato', amount: 500, unit: 'g', checked: false },
      ],
    })
    await renderScreen(<ShoppingScreen />)
    const user = userEvent.setup()
    await user.press(screen.getByText('Egg'))
    await user.press(screen.getByText('Remove checked items'))
    expect(useKitchenStore.getState().shopping.map((item) => item.ingredientId)).toEqual(['tomato'])
  })

  it('filters the list and adds an ingredient from search', async () => {
    useKitchenStore.setState({
      shopping: [
        { key: 'egg:piece', ingredientId: 'egg', amount: 4, unit: 'piece', checked: false },
        { key: 'tomato:g', ingredientId: 'tomato', amount: 500, unit: 'g', checked: false },
      ],
    })
    await renderScreen(<ShoppingScreen />)
    const user = userEvent.setup()
    await user.type(screen.getByTestId('shopping-search'), 'cucu')
    expect(screen.queryByText('Egg')).toBeNull()
    await user.press(screen.getByText('Cucumber'))
    expect(useKitchenStore.getState().shopping.map((item) => item.ingredientId)).toContain(
      'cucumber',
    )
  })
})
