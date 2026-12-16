import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { isAdminEmail } from '@/lib/auth-admin'
import { normalizeAdminStoreReturnUrl } from '@/lib/admin-store-view'

export async function GET(request: NextRequest) {
  const returnTo = request.nextUrl.searchParams.get('returnTo')
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ destination: returnTo || '/' })
  }

  if (isAdminEmail(user.email)) {
    if (returnTo?.includes('admin_view=1')) {
      return NextResponse.json({ destination: normalizeAdminStoreReturnUrl(returnTo) })
    }
    return NextResponse.json({ destination: '/admin' })
  }

  return NextResponse.json({ destination: returnTo || '/dashboard' })
}
