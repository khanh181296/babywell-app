import '@/lib/i18n'

import { fireEvent, render, screen, userEvent } from '@testing-library/react-native'
import { Inbox } from 'lucide-react-native'
import { useState } from 'react'

import { ApiError } from '@/lib/api'

import { Checkbox } from './checkbox'
import { EmptyState } from './empty-state'
import { ErrorState } from './error-state'
import { Input } from './input'
import { ListItem } from './list-item'
import { SegmentedControl } from './segmented-control'

describe('Input', () => {
  it('shows the error instead of the hint', async () => {
    await render(<Input label="Email" hint="We never share it" error="Required" />)
    expect(screen.getByText('Required')).toBeTruthy()
    expect(screen.queryByText('We never share it')).toBeNull()
  })

  it('toggles password visibility', async () => {
    await render(<Input label="Password" secureTextEntry defaultValue="secret" />)
    const field = screen.getByLabelText('Password')
    expect(field.props.secureTextEntry).toBe(true)

    await fireEvent.press(screen.getByRole('button'))

    expect(screen.getByLabelText('Password').props.secureTextEntry).toBe(false)
  })
})

describe('Checkbox', () => {
  it('reports the next value', async () => {
    const onChange = jest.fn()
    await render(<Checkbox checked={false} onChange={onChange} label="Accept" />)
    await userEvent.setup().press(screen.getByRole('checkbox', { name: 'Accept' }))
    expect(onChange).toHaveBeenCalledWith(true)
  })
})

describe('SegmentedControl', () => {
  function Harness() {
    const [value, setValue] = useState<'a' | 'b'>('a')
    return (
      <SegmentedControl
        options={[
          { value: 'a', label: 'A' },
          { value: 'b', label: 'B' },
        ]}
        value={value}
        onChange={setValue}
      />
    )
  }

  it('selects the pressed option', async () => {
    await render(<Harness />)
    await userEvent.setup().press(screen.getByRole('radio', { name: 'B' }))
    expect(screen.getByRole('radio', { name: 'B' })).toBeSelected()
    expect(screen.getByRole('radio', { name: 'A' })).not.toBeSelected()
  })
})

describe('ListItem', () => {
  it('is pressable only with onPress', async () => {
    const onPress = jest.fn()
    const { rerender } = await render(<ListItem title="Language" value="EN" />)
    expect(screen.queryByRole('button')).toBeNull()

    await rerender(<ListItem title="Language" value="EN" onPress={onPress} />)
    await userEvent.setup().press(screen.getByRole('button', { name: /Language/ }))
    expect(onPress).toHaveBeenCalled()
  })
})

describe('EmptyState / ErrorState', () => {
  it('renders the action', async () => {
    const onAction = jest.fn()
    await render(
      <EmptyState icon={Inbox} title="Nothing" actionLabel="Create" onAction={onAction} />,
    )
    await userEvent.setup().press(screen.getByRole('button', { name: 'Create' }))
    expect(onAction).toHaveBeenCalled()
  })

  it('shows a translated message and retries', async () => {
    const onRetry = jest.fn()
    await render(
      <ErrorState error={new ApiError({ kind: 'network', message: 'x' })} onRetry={onRetry} />,
    )
    expect(screen.getByText(/internet|mạng/i)).toBeTruthy()
    await userEvent.setup().press(screen.getByRole('button'))
    expect(onRetry).toHaveBeenCalled()
  })
})
