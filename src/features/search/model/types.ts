export interface IUseCancelableSearchResult<T> {
  data: T | null
  isLoading: boolean
  error: string | null
  refetch: (options?: { ignoreCache?: boolean }) => Promise<void>
}
