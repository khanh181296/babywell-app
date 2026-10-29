import { useBabyStore } from './store'

beforeEach(() => useBabyStore.setState({ baby: null, tastings: [] }))

describe('baby store', () => {
  it('saves the baby with a trimmed nickname', () => {
    useBabyStore.getState().setBaby({ name: '  Bean ', birth: '2026-04-01' })
    expect(useBabyStore.getState().baby).toEqual({ name: 'Bean', birth: '2026-04-01' })
  })

  it('logs and removes tastings, dropping empty notes', () => {
    const store = useBabyStore.getState()
    const first = store.log('banana', 'love', '   ', new Date(2026, 9, 1))
    store.log('egg', 'ok', ' a little rash? no ', new Date(2026, 9, 2))
    expect(first).not.toHaveProperty('note')
    expect(useBabyStore.getState().tastings[1]?.note).toBe('a little rash? no')
    store.remove(first.id)
    expect(useBabyStore.getState().tastings.map((tasting) => tasting.food)).toEqual(['egg'])
  })
})
