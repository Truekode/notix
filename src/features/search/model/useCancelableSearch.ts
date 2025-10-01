'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { httpClient, isAbortError, isHttpError, isNetworkError } from '@shared/api/http-client'
import type { IUseCancelableSearchResult } from './types'
import { mapApiToSearchItems, SearchItem } from '@entities/search'

export function useCancelableSearch(query: string): IUseCancelableSearchResult<SearchItem[]> {
  const cacheRef = useRef<Map<string, SearchItem[]>>(new Map())
  const abortRef = useRef<AbortController | null>(null)
  const latestQueryRef = useRef<string>('')

  const [data, setData] = useState<SearchItem[] | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)

  const run = useCallback(
    async (ignoreCache = false) => {
      const q = query.trim()

      abortRef.current?.abort()

      if (q.length === 0) {
        setIsLoading(false)
        setError(null)
        setData([])
        return
      }

      if (!ignoreCache && cacheRef.current.has(q)) {
        setIsLoading(false)
        setError(null)
        setData(cacheRef.current.get(q) || [])
        return
      }

      setIsLoading(true)
      setError(null)
      latestQueryRef.current = q

      const controller = new AbortController()
      abortRef.current = controller
      try {
        const res = await httpClient.get<string[]>('/api/search', {
          query: { q },
          signal: controller.signal,
        })

        if (latestQueryRef.current === q) {
          const mapped = mapApiToSearchItems(res)
          cacheRef.current.set(q, mapped)
          setData(mapped)
          setIsLoading(false)
        }
      } catch (e) {
        if (isAbortError(e)) {
          setIsLoading(false)
          return
        }
        let message = 'unknown'
        if (isNetworkError(e)) message = 'network'
        else if (isHttpError(e)) message = `http-${e.status}`
        setError(message)
        setIsLoading(false)
      }
    },
    [query],
  )

  useEffect(() => {
    return () => {
      abortRef.current?.abort()
    }
  }, [])

  const refetch = useCallback(
    async (options?: { ignoreCache?: boolean }) => {
      await run(options?.ignoreCache ?? true)
    },
    [run],
  )

  return {
    data,
    isLoading,
    error,
    refetch,
  }
}
