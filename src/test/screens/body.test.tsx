import { fireEvent, screen, waitFor } from '@testing-library/react-native'

import BodyScreen from '@/app/body'
import { useHealthProfile } from '@/features/health'

import { renderScreen } from '../render'

describe('BodyScreen', () => {
  beforeEach(() => useHealthProfile.setState({ profile: null }))

  it('calculates daily calories from the form and saves the profile', async () => {
    await renderScreen(<BodyScreen />)
    await fireEvent.changeText(screen.getByTestId('body-age'), '30')
    await fireEvent.changeText(screen.getByTestId('body-weight'), '55')
    await fireEvent.changeText(screen.getByTestId('body-height'), '160')
    await fireEvent.press(screen.getByTestId('body-save'))

    await waitFor(() => expect(screen.getByTestId('body-daily')).toHaveTextContent('1,700'), {
      timeout: 3000,
    })
    expect(useHealthProfile.getState().profile).toMatchObject({
      age: 30,
      heightCm: 160,
      weightKg: 55,
    })
  })
})
