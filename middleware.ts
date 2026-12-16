import { updateSession } from '@/lib/supabase/middleware'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Routes that require authentication check
  const protectedRoutes = ['/dashboard', '/orders', '/wishlist', '/admin']
  const authRoutes = ['/login', '/signup', '/forgot-password', '/reset-password']

  const isProtected = protectedRoutes.some(r => pathname.startsWith(r))
  const isAuthRoute = authRoutes.some(r => pathname.startsWith(r))

  // FAST PATH — public routes that need no auth check at all
  if (!isProtected && !isAuthRoute) {
    return NextResponse.next()
  }

  // SLOW PATH — only run expensive auth check for routes that need it
  const { response, user } = await updateSession(request)

  if (isProtected && !user) {
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('returnTo', pathname)
    const redirectRes = NextResponse.redirect(loginUrl)
    response.headers.forEach((value, key) => {
      if (key.toLowerCase() === 'set-cookie') {
        redirectRes.headers.append('Set-Cookie', value)
      }
    })
    return redirectRes
  }

  if (isAuthRoute && user) {
    const returnTo = request.nextUrl.searchParams.get('returnTo')
    const destination = returnTo && returnTo.startsWith('/') ? returnTo : '/'
    return NextResponse.redirect(new URL(destination, request.url))
  }

  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
