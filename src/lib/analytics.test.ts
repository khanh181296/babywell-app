import { analytics, setAnalyticsProvider } from './analytics'

describe('analytics', () => {
  it('forwards typed events to the provider', () => {
    const provider = { track: jest.fn(), screen: jest.fn(), identify: jest.fn() }
    setAnalyticsProvider(provider)

    analytics.track({ name: 'wheel_spin', meal: 'lunch' })
    analytics.screen('/notes')

    expect(provider.track).toHaveBeenCalledWith('wheel_spin', { meal: 'lunch' })
    expect(provider.screen).toHaveBeenCalledWith('/notes')
  })
})
