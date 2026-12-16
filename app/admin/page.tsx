import { createClient, createAdminClient } from '@/lib/supabase/server'
import { isAdminEmail } from '@/lib/auth-admin'
import { redirect } from 'next/navigation'
import { Package, ShoppingBag, Clock, Calendar } from 'lucide-react'
import Link from 'next/link'
import { OrderStatusSelect } from './OrderStatusSelect'

export default async function AdminDashboard() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || !isAdminEmail(user.email)) {
    redirect('/')
  }

  // Today's date for filter
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  let totalProducts = 0
  let totalOrders = 0
  let pendingOrders = 0
  let todaysOrders = 0
  let recentOrdersData: any[] = []
  let fetchError = null

  const adminSupabase = createAdminClient()

  try {
    // Fetch all stats in parallel
    const [
      prodRes,
      ordRes,
      pendRes,
      todayRes,
      ordersRes
    ] = await Promise.all([
      adminSupabase.from('products').select('*', { count: 'exact', head: true }).eq('is_active', true),
      adminSupabase.from('orders').select('*', { count: 'exact', head: true }),
      adminSupabase.from('orders').select('*', { count: 'exact', head: true }).eq('order_status', 'pending'),
      adminSupabase.from('orders').select('*', { count: 'exact', head: true }).gte('created_at', today.toISOString()),
      adminSupabase.from('orders').select(`
        id, order_number, full_name, total, order_status, created_at,
        order_items ( product_name, quantity )
      `).order('created_at', { ascending: false }).limit(5)
    ])

    if (prodRes.error) throw prodRes.error
    if (ordRes.error) throw ordRes.error
    if (pendRes.error) throw pendRes.error
    if (todayRes.error) throw todayRes.error
    if (ordersRes.error) throw ordersRes.error

    totalProducts = prodRes.count || 0
    totalOrders = ordRes.count || 0
    pendingOrders = pendRes.count || 0
    todaysOrders = todayRes.count || 0
    recentOrdersData = ordersRes.data || []
  } catch (err: any) {
    console.error('Admin dashboard fetch error:', err)
    fetchError = err.message || 'Database query failed. Please verify that your Supabase tables are set up.'
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-heading font-bold text-text-primary">Dashboard</h1>
        <p className="text-text-secondary mt-1">Welcome back. Here is what is happening with your store today.</p>
      </div>

      {fetchError && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 p-6 rounded-2xl space-y-2">
          <h3 className="font-bold text-lg">⚠️ Supabase Schema Setup Required</h3>
          <p className="text-sm">
            The admin panel is active, but we could not query the tables. Please execute the SQL setup commands in your Supabase SQL Editor.
          </p>
          <p className="text-xs font-mono bg-amber-100/50 p-2 rounded border border-amber-200/50">
            Error details: {fetchError}
          </p>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-start gap-4">
          <div className="p-3 bg-brand-green/10 rounded-xl text-brand-green">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-text-secondary font-medium">Active Products</p>
            <p className="text-2xl font-bold text-text-primary mt-1">{totalProducts || 0}</p>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-start gap-4">
          <div className="p-3 bg-blue-50 rounded-xl text-blue-600">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-text-secondary font-medium">Total Orders</p>
            <p className="text-2xl font-bold text-text-primary mt-1">{totalOrders || 0}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-start gap-4">
          <div className="p-3 bg-orange-50 rounded-xl text-orange-600">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-text-secondary font-medium">Pending Orders</p>
            <p className="text-2xl font-bold text-text-primary mt-1">{pendingOrders || 0}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-start gap-4">
          <div className="p-3 bg-purple-50 rounded-xl text-purple-600">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-text-secondary font-medium">Orders Today</p>
            <p className="text-2xl font-bold text-text-primary mt-1">{todaysOrders || 0}</p>
          </div>
        </div>
      </div>

      {/* Recent Orders Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
          <h2 className="font-semibold text-lg text-text-primary">Recent Orders</h2>
          <Link href="/admin/orders" className="text-sm text-brand-green font-medium hover:underline">
            View All
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px]">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left py-3 px-6 text-xs font-medium text-text-muted uppercase tracking-wider">Order</th>
                <th className="text-left py-3 px-6 text-xs font-medium text-text-muted uppercase tracking-wider">Customer</th>
                <th className="text-left py-3 px-6 text-xs font-medium text-text-muted uppercase tracking-wider">Items</th>
                <th className="text-left py-3 px-6 text-xs font-medium text-text-muted uppercase tracking-wider">Total</th>
                <th className="text-left py-3 px-6 text-xs font-medium text-text-muted uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {!recentOrdersData || recentOrdersData.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-text-secondary">
                    No recent orders found.
                  </td>
                </tr>
              ) : (
                recentOrdersData.map((order: any) => (
                  <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                    <td className="py-4 px-6 text-sm">
                      <Link href={`/admin/orders/${order.id}`} className="font-semibold text-brand-green hover:underline">
                        {order.order_number}
                      </Link>
                      <div className="text-xs text-text-muted mt-1">
                        {new Date(order.created_at).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="py-4 px-6 text-sm text-text-secondary">
                      {order.full_name}
                    </td>
                    <td className="py-4 px-6 text-sm text-text-secondary">
                      <div className="flex flex-col gap-0.5 max-w-[250px]">
                        {order.order_items?.map((item: any, i: number) => (
                          <div key={i} className="truncate" title={`${item.quantity}x ${item.product_name}`}>
                            {item.quantity}x {item.product_name}
                          </div>
                        ))}
                      </div>
                    </td>
                    <td className="py-4 px-6 text-sm font-medium text-text-primary">
                      Rs. {order.total.toLocaleString()}
                    </td>
                    <td className="py-4 px-6 text-sm">
                      <OrderStatusSelect orderId={order.id} currentStatus={order.order_status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
