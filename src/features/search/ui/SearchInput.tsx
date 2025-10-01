'use client'
import { useEffect, useMemo, useRef } from 'react'
import type { ISearchInputProps } from './types'

export function SearchInput(props: ISearchInputProps) {
  const {
    value,
    onChange,
    onDebouncedChange,
    onSearch,
    debounceMs = 300,
    placeholder,
    className,
  } = props

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (!onDebouncedChange) return
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      onDebouncedChange(value)
    }, debounceMs)
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [value, debounceMs, onDebouncedChange])

  const hasValue = useMemo(() => value.length > 0, [value])

  return (
    <div className={['relative inline-flex items-center', className].filter(Boolean).join(' ')}>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            onSearch?.(value)
          }
        }}
        placeholder={placeholder ?? 'Search...'}
        className="h-10 w-72 rounded-md border border-black/10 dark:border-white/20 bg-background px-3 pr-9 text-sm outline-none focus:ring-2 focus:ring-primary/40"
      />
      {hasValue ? (
        <button
          type="button"
          aria-label="Clear"
          className="absolute right-2 inline-flex size-6 items-center justify-center rounded hover:bg-primary/10"
          onClick={() => {
            onChange('')
            onDebouncedChange?.('')
          }}
        >
          ×
        </button>
      ) : null}
    </div>
  )
}
