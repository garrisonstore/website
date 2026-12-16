import Link from 'next/link'
import { Package, Clock, MapPin, User, ChevronRight, ShoppingBag, CalendarDays } from 'lucide-react'
import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export const metadata: Metadata = { title: 'My Dashboard' }

/* ─── Status badge helper ──────────────────────────────────── */
const STATUS_STYLES: Record<string, string> = {
  pending:    'bg-yellow-100 text-yellow-700',
  confirmed:  'bg-blue-100 text-blue-700',
  processing: 'bg-purple-100 text-purple-700',
  shipped:    'bg-indigo-100 text-indigo-700',
  delivered:  'bg-green-100 text-green-700',
  cancelled:  'bg-red-100 text-red-700',
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-PK', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login?returnTo=/dashboard')
  }

  /* ── Fetch everything in parallel ─────────────────────────── */
  const [profileResult, totalResult, pendingResult, ordersResult, addressesResult] =
    await Promise.all([
      supabase.from('profiles').select('id, full_name, phone, avatar_url').eq('id', user.id).single(),
      supabase.from('orders').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
      supabase.from('orders').select('*', { count: 'exact', head: true }).eq('user_id', user.id).eq('order_status', 'pending'),
      supabase
        .from('orders')
        .select(`id, order_number, total, order_status, created_at, order_items(product_name, quantity)`)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(5),
      supabase.from('addresses').select('id, full_name, phone, province, city, area, building, colony, full_address, label, is_default').eq('user_id', user.id).order('is_default', { ascending: false }),
    ])

  let profile = profileResult.data

  // Create profile on the fly if missing (pre-trigger signup)
  if (!profile) {
    const { data: newProfile } = await supabase
      .from('profiles')
      .insert({
        id: user.id,
        email: user.email,
        full_name: user.user_metadata?.full_name || user.email?.split('@')[0],
      })
      .select()
      .single()
    if (newProfile) profile = newProfile
  }

  const displayName = profile?.full_name || user.email?.split('@')[0] || 'User'
  const totalOrders = totalResult.count ?? 0
  const pendingOrders = pendingResult.count ?? 0
  const recentOrders = (ordersResult.data ?? []) as any[]
  const addresses = (addressesResult.data ?? []) as any[]
  const memberSince = user.created_at ? formatDate(user.created_at) : '—'

  return (
    <div className="container-custom py-10" id="dashboard-page">
      <div className="mb-8">
        <h1 className="text-3xl font-heading font-bold text-text-primary">Hello, {displayName} 👋</h1>
        <p className="text-text-muted mt-1">Welcome back to your Garrison Store account</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* ── Main column ─────────────────────────────────── */}
        <div className="lg:col-span-2 space-y-6">

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
              <Package className="w-6 h-6 text-brand-green mb-2" />
              <p className="text-2xl font-bold text-text-primary">{totalOrders}</p>
              <p className="text-sm text-text-muted">Total Orders</p>
            </div>
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
              <Clock className="w-6 h-6 text-brand-orange mb-2" />
              <p className="text-2xl font-bold text-text-primary">{pendingOrders}</p>
              <p className="text-sm text-text-muted">Pending Orders</p>
            </div>
          </div>

          {/* Recent Orders */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="font-heading font-semibold text-lg">Recent Orders</h2>
              {recentOrders.length > 0 && (
                <Link href="/orders" className="text-sm text-brand-green hover:underline">
                  View All
                </Link>
              )}
            </div>

            {recentOrders.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <ShoppingBag className="w-10 h-10 text-text-muted/30 mx-auto mb-3" />
                <p className="text-text-muted mb-4">No orders yet. Start shopping!</p>
                <Link href="/shop" className="btn-primary text-sm py-2 px-6 inline-block">
                  Browse Products
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {recentOrders.map((order: any) => {
                  const itemsSummary = order.order_items
                    ?.map((i: any) => i.product_name)
                    .join(', ') || '—'
                  const statusStyle = STATUS_STYLES[order.order_status] || STATUS_STYLES.pending

                  return (
                    <div key={order.id} className="px-6 py-4 flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <p className="font-semibold text-text-primary text-sm">{order.order_number}</p>
                        <p className="text-xs text-text-muted truncate mt-0.5">{itemsSummary}</p>
                        <p className="text-xs text-text-muted mt-0.5">{formatDate(order.created_at)}</p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <div>
                          <p className="text-sm font-bold text-brand-orange text-right">
                            Rs. {Number(order.total).toLocaleString()}
                          </p>
                          <span className={`inline-block mt-0.5 text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full ${statusStyle}`}>
                            {order.order_status}
                          </span>
                        </div>
                        <Link href="/orders" className="text-text-muted hover:text-brand-green">
                          <ChevronRight className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* ── Sidebar ─────────────────────────────────────── */}
        <div className="space-y-4">

          {/* Profile card */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-brand-green/10 rounded-full flex items-center justify-center">
                <User className="w-6 h-6 text-brand-green" />
              </div>
              <div>
                <p className="font-semibold text-text-primary">{displayName}</p>
                <p className="text-sm text-text-muted">{user.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-text-muted mb-5">
              <CalendarDays className="w-3.5 h-3.5" />
              <span>Member since {memberSince}</span>
            </div>
            <Link href="/profile" className="btn-secondary w-full text-center text-sm py-2.5 block">
              Edit Profile
            </Link>
          </div>

          {/* Addresses */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-brand-gold" />
                <h3 className="font-semibold">Saved Addresses</h3>
              </div>
              <Link href="/addresses" className="text-xs text-brand-green hover:underline font-medium">
                Manage
              </Link>
            </div>

            {addresses.length === 0 ? (
              <p className="text-sm text-text-muted mb-3">No saved addresses yet.</p>
            ) : (
              <div className="space-y-3 mb-3">
                {addresses.slice(0, 2).map((addr: any) => (
                  <div key={addr.id} className="text-sm text-text-muted bg-bg-secondary rounded-xl p-4">
                    <p className="font-medium text-text-primary">
                      {addr.label === 'OFFICE' ? '🏢' : '🏠'} {addr.label || 'Home'}
                      {addr.is_default && (
                        <span className="ml-2 text-[10px] font-bold text-brand-green bg-brand-green/10 px-1.5 py-0.5 rounded-full">Default</span>
                      )}
                    </p>
                    {addr.full_name && <p className="mt-1">{addr.full_name}</p>}
                    <p className="mt-0.5">
                      {[addr.building, addr.colony, addr.area].filter(Boolean).join(', ')}
                    </p>
                    <p>{[addr.city, addr.province].filter(Boolean).join(', ')}</p>
                  </div>
                ))}
                {addresses.length > 2 && (
                  <p className="text-xs text-text-muted">+{addresses.length - 2} more address{addresses.length - 2 > 1 ? 'es' : ''}</p>
                )}
              </div>
            )}

            <Link
              href="/addresses"
              className="text-sm text-brand-green hover:underline mt-1 inline-block font-medium"
              id="add-address-link"
            >
              + Add New Address
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
