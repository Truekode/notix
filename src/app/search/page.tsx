'use client'
import { Suspense, useEffect, useState } from 'react'
import { SearchInput, SearchResults, useCancelableSearch } from '@features/search'
import { useRouter, useSearchParams } from 'next/navigation'

function SearchPageClient() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [query, setQuery] = useState<string>('')
  const [debounced, setDebounced] = useState<string>('')
  const { data, isLoading, error, refetch } = useCancelableSearch(debounced)

  useEffect(() => {
    const urlQ = (searchParams?.get('q') ?? '').trim()
    if (urlQ !== query) setQuery(urlQ)
  }, [searchParams])

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query), 300)
    return () => clearTimeout(t)
  }, [query])

  useEffect(() => {
    const debouncedValue = debounced ?? ''
    updateUrl(debouncedValue, false)
    void refetch({ ignoreCache: false })
  }, [debounced])

  function updateUrl(nextQ: string, push = false) {
    const params = new URLSearchParams(searchParams ? searchParams.toString() : '')
    if (nextQ) params.set('q', nextQ)
    else params.delete('q')
    const qs = params.toString()
    const href = qs ? `?${qs}` : ''
    if (push) router.push(href)
    else router.replace(href)
  }

  return (
    <div className="font-sans min-h-svh p-6 flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <SearchInput
          value={query}
          onChange={(v) => {
            setQuery(v)
          }}
          onDebouncedChange={() => {}}
          onSearch={() => {
            updateUrl(query, true)
            refetch({ ignoreCache: true })
          }}
          placeholder="Search..."
        />
        <span className="text-sm text-foreground/70">
          {isLoading ? 'Loading…' : error ? `Error: ${error}` : `${data?.length ?? 0} results`}
        </span>
      </div>

      <SearchResults
        query={query}
        isLoading={isLoading}
        error={error}
        data={data}
        onRetry={() => refetch({ ignoreCache: true })}
      />
    </div>
  )
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-foreground/60">Loading…</div>}>
      <SearchPageClient />
    </Suspense>
  )
}
