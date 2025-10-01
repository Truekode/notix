import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import SearchPage from './page'

jest.mock('next/navigation', () => {
  const params = new URLSearchParams()
  return {
    useSearchParams: () => params,
    useRouter: () => ({
      replace: jest.fn(),
      push: jest.fn(),
    }),
  }
})

jest.mock('@features/search', () => {
  const actual = jest.requireActual('@features/search')
  return {
    ...actual,
    useCancelableSearch: (q: string) => ({
      data: q ? [`${q}-1`] : [],
      isLoading: false,
      error: null,
      refetch: jest.fn(),
    }),
  }
})

test('renders input and shows empty state initially', () => {
  render(<SearchPage />)
  expect(screen.getByPlaceholderText('Search...')).toBeInTheDocument()
  expect(screen.getByText(/Start typing/i)).toBeInTheDocument()
})

test('typing updates results after debounce', async () => {
  jest.useFakeTimers()
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })
  render(<SearchPage />)
  const input = screen.getByPlaceholderText('Search...')
  await user.type(input, 'abc')
  jest.advanceTimersByTime(300)
  await Promise.resolve()
  expect(await screen.findByText('abc-1')).toBeInTheDocument()
})
