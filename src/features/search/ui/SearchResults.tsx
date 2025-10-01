'use client'
import type { ISearchResultsProps } from './types'

export function SearchResults({ query, isLoading, error, data, onRetry }: ISearchResultsProps) {
  return (
    <div className="w-full max-w-lg">
      {!query ? (
        <div className="text-sm text-foreground/60 transition-opacity duration-200">
          Start typing to search…
        </div>
      ) : isLoading ? (
        <ul className="space-y-2 transition-opacity duration-200">
          {Array.from({ length: 6 }).map((_, i) => (
            <li key={i} className="h-10 w-full animate-pulse rounded bg-foreground/10" />
          ))}
        </ul>
      ) : error ? (
        <div className="flex items-center gap-3 text-sm text-red-600 dark:text-red-400 transition-opacity duration-200">
          <span>Error: {error}</span>
          <button
            className="rounded border border-red-500/40 px-2 py-1 text-xs hover:bg-red-500/10"
            onClick={onRetry}
          >
            Retry
          </button>
        </div>
      ) : !data || data.length === 0 ? (
        <div className="text-sm text-foreground/60 transition-opacity duration-200">No results</div>
      ) : (
        <ul className="divide-y divide-foreground/10 rounded-md border border-foreground/10 bg-background transition-opacity duration-200">
          {data.map((item) => (
            <li key={item.id} className="px-3 py-2 h-10 flex items-center text-sm">
              {item.title}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
