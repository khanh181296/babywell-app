import { screen, userEvent } from '@testing-library/react-native'

import PlanScreen from '@/app/(app)/plan'
import DietScreen from '@/app/diet'
import NewRecipeScreen from '@/app/recipe/new'
import { useKitchenStore } from '@/features/kitchen'
import { filterRecipes, useCustomRecipes } from '@/features/recipes'
import { renderScreen } from '@/test/render'

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), back: jest.fn() },
  useLocalSearchParams: () => ({}),
  useFocusEffect: (effect: () => () => void) =>
    jest.requireActual('react').useEffect(effect, [effect]),
}))

describe('weekly menu', () => {
  beforeEach(() =>
    useKitchenStore.setState({ plan: [], exclude: [], members: [], eatingToday: [] }),
  )

  it('plans 7 days on demand', async () => {
    await renderScreen(<PlanScreen />)
    await userEvent.setup().press(screen.getByTestId('plan-generate'))
    expect(useKitchenStore.getState().plan).toHaveLength(7)
    expect(screen.getAllByLabelText('Swap this dish')).toHaveLength(21)
  })
})

describe('my diet', () => {
  it('excluding pork removes pork dishes everywhere', async () => {
    useKitchenStore.setState({ exclude: [] })
    await renderScreen(<DietScreen />)
    await userEvent.setup().press(screen.getByRole('checkbox', { name: /Pork/ }))
    const { exclude } = useKitchenStore.getState()
    expect(exclude).toEqual(['pork'])
    expect(filterRecipes({ exclude }).some((recipe) => recipe.id === 'bun-cha')).toBe(false)
  })
})

describe('my own dish', () => {
  it('saves a dish that then joins the catalog', async () => {
    useCustomRecipes.setState({ recipes: [] })
    await renderScreen(<NewRecipeScreen />)
    const user = userEvent.setup()
    await user.type(screen.getByTestId('new-recipe-name'), 'Grandma rice')
    await user.press(screen.getByTestId('new-recipe-save'))
    const [saved] = useCustomRecipes.getState().recipes
    expect(saved?.name.en).toBe('Grandma rice')
    expect(filterRecipes({ meal: 'dinner' }).some((recipe) => recipe.id === saved?.id)).toBe(true)
  })
})
