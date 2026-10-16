import { FREE_SPINS_PER_DAY, spinsLeft, useKitchenStore } from './store'

const reset = () =>
  useKitchenStore.setState({
    favorites: [],
    history: [],
    shopping: [],
    spins: { day: new Date().toISOString().slice(0, 10), used: 0, bonus: 0 },
  })

describe('kitchen store', () => {
  beforeEach(reset)

  it('toggles favorites', () => {
    expect(useKitchenStore.getState().toggleFavorite('pho-bo')).toBe(true)
    expect(useKitchenStore.getState().favorites).toEqual(['pho-bo'])
    expect(useKitchenStore.getState().toggleFavorite('pho-bo')).toBe(false)
    expect(useKitchenStore.getState().favorites).toEqual([])
  })

  it('keeps the latest cook of a dish at the top of history', () => {
    const { markCooked } = useKitchenStore.getState()
    markCooked('a')
    markCooked('b')
    markCooked('a')
    expect(useKitchenStore.getState().history.map((entry) => entry.recipeId)).toEqual(['a', 'b'])
  })

  it('merges shopping amounts for the same ingredient and unit', () => {
    const { addToShopping } = useKitchenStore.getState()
    addToShopping([{ ingredientId: 'egg', amount: 2, unit: 'piece' }])
    addToShopping([{ ingredientId: 'egg', amount: 3, unit: 'piece' }])
    expect(useKitchenStore.getState().shopping).toEqual([
      { key: 'egg:piece', ingredientId: 'egg', amount: 5, unit: 'piece', checked: false },
    ])
  })

  it('limits free spins and adds bonus spins', () => {
    const store = useKitchenStore.getState()
    for (let index = 0; index < FREE_SPINS_PER_DAY; index++) expect(store.consumeSpin()).toBe(true)
    expect(useKitchenStore.getState().consumeSpin()).toBe(false)
    useKitchenStore.getState().addBonusSpins(2)
    expect(spinsLeft(useKitchenStore.getState().spins)).toBe(2)
  })

  it('resets spins on a new day', () => {
    useKitchenStore.setState({ spins: { day: '2000-01-01', used: 99, bonus: 0 } })
    expect(spinsLeft(useKitchenStore.getState().spins)).toBe(FREE_SPINS_PER_DAY)
  })
})
