import { render, screen, userEvent, waitFor } from '@testing-library/react-native'

import { i18n } from '@/lib/i18n'
import { createQueryWrapper } from '@/test-utils'

import { authApi } from '../api'
import { useAuthStore } from '../store'
import { SignInForm } from './sign-in-form'

jest.mock('../api', () => ({ authApi: { signIn: jest.fn() } }))

describe('SignInForm', () => {
  beforeAll(() => i18n.changeLanguage('en'))
  beforeEach(() => useAuthStore.setState({ status: 'signedOut', user: null }))

  it('shows translated validation errors and does not call the API', async () => {
    const { wrapper } = createQueryWrapper()
    await render(<SignInForm />, { wrapper })

    await userEvent.setup().press(screen.getByTestId('sign-in-submit'))

    expect(await screen.findAllByText('This field is required')).toHaveLength(2)
    expect(authApi.signIn).not.toHaveBeenCalled()
  })

  it('signs in with valid credentials', async () => {
    jest.mocked(authApi.signIn).mockResolvedValue({
      user: { id: '1', email: 'a@b.co', name: 'A' },
      tokens: { accessToken: 'a', refreshToken: 'r' },
    })
    const user = userEvent.setup()
    const { wrapper } = createQueryWrapper()
    await render(<SignInForm />, { wrapper })

    await user.type(screen.getByTestId('sign-in-email'), 'a@b.co')
    await user.type(screen.getByTestId('sign-in-password'), '12345678')
    await user.press(screen.getByTestId('sign-in-submit'))

    await waitFor(() => expect(useAuthStore.getState().status).toBe('signedIn'))
    expect(authApi.signIn).toHaveBeenCalledWith({ email: 'a@b.co', password: '12345678' })
  })
})
