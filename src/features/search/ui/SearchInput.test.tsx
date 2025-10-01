import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { SearchInput } from './SearchInput'

function setup(initial = '') {
  const props = {
    onChange: jest.fn(),
    onDebouncedChange: jest.fn(),
    onSearch: jest.fn(),
    debounceMs: 300,
    placeholder: 'Search...',
  }

  function Wrapper() {
    const [value, setValue] = useState(initial)
    return (
      <SearchInput
        value={value}
        onChange={(v) => {
          props.onChange(v)
          setValue(v)
        }}
        onDebouncedChange={props.onDebouncedChange}
        onSearch={props.onSearch}
        debounceMs={props.debounceMs}
        placeholder={props.placeholder}
      />
    )
  }

  render(<Wrapper />)
  const input = screen.getByPlaceholderText('Search...') as HTMLInputElement
  return {
    input,
    props,
  }
}

let user = userEvent.setup()

beforeEach(() => {
  jest.useFakeTimers()
  user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })
})
afterEach(() => {
  jest.useRealTimers()
})

test('calls onChange on each keystroke but debounced callback only after delay', async () => {
  const { input, props } = setup()
  await user.type(input, 'abc')
  expect(props.onChange).toHaveBeenCalledTimes(3)
  expect(props.onDebouncedChange).not.toHaveBeenCalled()
  jest.advanceTimersByTime(300)
  await Promise.resolve()
  expect(props.onDebouncedChange).toHaveBeenCalledWith('abc')
})

test('Enter triggers onSearch immediately', async () => {
  jest.useRealTimers()
  const localUser = userEvent.setup()
  const { input, props } = setup()
  await localUser.type(input, 'q{enter}')
  expect(props.onSearch).toHaveBeenCalledWith('q')
})

test('Clear button clears value and fires debounced change with empty string', async () => {
  const { input, props } = setup('text')
  const clear = await screen.findByRole('button', { name: /clear/i })
  await user.click(clear)
  jest.advanceTimersByTime(300)
  await Promise.resolve()
  expect(props.onDebouncedChange).toHaveBeenCalledWith('')
})
