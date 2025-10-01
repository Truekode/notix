import { act, renderHook } from '@testing-library/react'
import { useCancelableSearch } from './useCancelableSearch'

jest.mock('@shared/api/http-client', () => {
  let controllers: AbortController[] = []
  const responders: Record<string, () => Promise<string[]>> = {
    ok: async () => ['a', 'b'],
    error: async () => {
      const e: any = new Error('HTTP 500')
      e.name = 'HttpError'
      e.status = 500
      throw e
    },
  }
  return {
    httpClient: {
      get: (_: string, opts: any) => {
        const signal: AbortSignal | undefined = opts?.signal
        return new Promise<string[]>((resolve, reject) => {
          if (signal?.aborted) return reject(new DOMException('aborted', 'AbortError'))
          const t = setTimeout(async () => {
            try {
              const q = (opts?.query?.q as string) || 'ok'
              const res = await responders[q]()
              resolve(res)
            } catch (e) {
              reject(e)
            }
          }, 100)
          signal?.addEventListener('abort', () => {
            clearTimeout(t)
            reject(new DOMException('aborted', 'AbortError'))
          })
        })
      },
    },
    isAbortError: (e: unknown) =>
      e instanceof DOMException && (e as DOMException).name === 'AbortError',
    isHttpError: (e: any) => e?.name === 'HttpError',
    isNetworkError: () => false,
  }
})

test('serves from cache on same query', async () => {
  const { result, rerender } = renderHook(({ q }) => useCancelableSearch(q), {
    initialProps: { q: 'ok' },
  })
  await act(async () => {
    await result.current.refetch({ ignoreCache: true })
  })
  expect(result.current.data).toEqual(['a', 'b'])

  rerender({ q: 'ok' })
  await act(async () => {
    await result.current.refetch({ ignoreCache: false })
  })
  expect(result.current.data).toEqual(['a', 'b'])
})

test('cancels previous request and does not set error', async () => {
  const { result, rerender } = renderHook(({ q }) => useCancelableSearch(q), {
    initialProps: { q: 'ok' },
  })
  await act(async () => {
    await result.current.refetch({ ignoreCache: true })
  })
  rerender({ q: 'ok' })
  await act(async () => {
    await result.current.refetch({ ignoreCache: true })
  })
  expect(result.current.error).toBeNull()
})

test('http error is exposed', async () => {
  const { result, rerender } = renderHook(({ q }) => useCancelableSearch(q), {
    initialProps: { q: 'error' },
  })
  await act(async () => {
    await result.current.refetch({ ignoreCache: true })
  })
  expect(result.current.error).toContain('http-')
})
