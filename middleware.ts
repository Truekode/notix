import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

export function middleware(request: NextRequest) {
  const url = request.nextUrl
  if (url.pathname === '/') {
    const redirectUrl = new URL('/search' + (url.search || ''), url)
    return NextResponse.redirect(redirectUrl)
  }
  return NextResponse.next()
}

export const config = {
  matcher: ['/'],
}
