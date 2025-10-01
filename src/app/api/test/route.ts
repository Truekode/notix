import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const mode = searchParams.get('mode')
  const delayMs = Number(searchParams.get('delay') ?? '300')
  await new Promise((r) => setTimeout(r, delayMs))

  if (mode === 'error') {
    return NextResponse.json({ message: 'Server error' }, { status: 500 })
  }

  return NextResponse.json({
    ok: true,
    ts: Date.now(),
  })
}
