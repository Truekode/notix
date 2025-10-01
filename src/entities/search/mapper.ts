import type { SearchItem } from './types'

export function mapApiToSearchItems(items: string[]): SearchItem[] {
  return items.map((s, i) => ({
    id: `${s}-${i}`,
    title: s,
  }))
}
