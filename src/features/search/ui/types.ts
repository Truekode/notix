export interface ISearchInputProps {
  value: string
  onChange: (value: string) => void
  onDebouncedChange?: (value: string) => void
  onSearch?: (value: string) => void
  debounceMs?: number
  placeholder?: string
  className?: string
}

import type { SearchItem } from '@entities/search'

export interface ISearchResultsProps {
  query: string
  isLoading: boolean
  error: string | null
  data: SearchItem[] | null
  onRetry: () => void
}
