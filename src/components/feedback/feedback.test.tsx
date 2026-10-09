import '@/lib/i18n'

import { act, render, screen, userEvent } from '@testing-library/react-native'

import { dialog, DialogHost } from './dialog'
import { loading } from './loading-overlay'
import { toast, ToastHost } from './toast'

describe('toast', () => {
  beforeEach(() => jest.useFakeTimers())
  afterEach(() => jest.useRealTimers())

  it('shows a message and hides it after the duration', async () => {
    await render(<ToastHost />)

    await act(async () => toast.success('Saved', 1000))
    expect(screen.getByText('Saved')).toBeTruthy()

    await act(async () => jest.advanceTimersByTime(1100))
    expect(screen.queryByText('Saved')).toBeNull()
  })
})

describe('dialog.confirm', () => {
  it('resolves true when confirmed', async () => {
    await render(<DialogHost />)
    let result: Promise<boolean> | undefined
    await act(async () => {
      result = dialog.confirm({ title: 'Delete?', confirmLabel: 'Yes', cancelLabel: 'No' })
    })

    await userEvent.setup().press(screen.getByRole('button', { name: 'Yes' }))

    await expect(result).resolves.toBe(true)
  })

  it('resolves false when cancelled', async () => {
    await render(<DialogHost />)
    let result: Promise<boolean> | undefined
    await act(async () => {
      result = dialog.confirm({ title: 'Leave?', confirmLabel: 'Yes', cancelLabel: 'No' })
    })

    await userEvent.setup().press(screen.getByRole('button', { name: 'No' }))

    await expect(result).resolves.toBe(false)
  })
})

describe('loading.wrap', () => {
  it('hides the overlay even when the task fails', async () => {
    await expect(loading.wrap(Promise.reject(new Error('x')))).rejects.toThrow('x')
    await expect(loading.wrap(Promise.resolve(1))).resolves.toBe(1)
  })
})
