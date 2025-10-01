import { NextResponse } from 'next/server'

function mockSearch(query: string): string[] {
  const base = ['alpha', 'beta', 'gamma', 'delta', 'epsilon', 'zeta', 'eta', 'theta']
  const q = query.toLowerCase()
  return base.filter((x) => x.includes(q)).map((x) => `${x}:${q}`)
}

export async function GET(request: Request) {
  const url = new URL(request.url)
  const q = url.searchParams.get('q') || ''
  const delayMs = Number(url.searchParams.get('delay') || '400')

  await new Promise((r) => setTimeout(r, delayMs))

  if (q === 'error') {
    return NextResponse.json({ message: 'Server error' }, { status: 500 })
  }

  let results = q ? mockSearch(q) : []
  if (q && results.length === 0) {
    results = [`${q}-1`, `${q}-2`, `${q}-3`]
  }
  return NextResponse.json(results)
}
