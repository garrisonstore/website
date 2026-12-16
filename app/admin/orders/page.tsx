import { createClient, createAdminClient } from '@/lib/supabase/server'
import { isAdminEmail } from '@/lib/auth-admin'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Eye } from 'lucide-react'
import { OrderStatusSelect } from '../OrderStatusSelect'

const TABS = [
  { id: 'all', label: 'All Orders' },
  { id: 'pending', label: 'Pending' },
  { id: 'processing', label: 'Processing' },
  { id: 'confirmed', label: 'Confirmed' },
  { id: 'shipped', label: 'Shipped' },
  { id: 'delivered', label: 'Delivered' },
  { id: 'cancelled', label: 'Cancelled' },
]

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: { status?: string }
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user || !isAdminEmail(user.email)) {
    redirect('/')
  }

  const status = searchParams.status || 'all'

  const adminSupabase = createAdminClient()

  // Fetch orders based on status
  const query = adminSupabase
    .from('orders')
    .select(`
      id, order_number, full_name, phone,
      city, province, total, order_status,
      payment_status, created_at,
      order_items ( product_name, quantity, unit_price, product_image )
    `)
    .order('created_at', { ascending: false })

  if (status !== 'all') {
    query.eq('order_status', status)
  }

  const { data: orders } = await query

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-heading font-bold text-text-primary">Orders</h1>
        <p className="text-text-secondary mt-1">Manage and track customer deliveries.</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Tabs */}
        <div className="border-b border-gray-100 bg-gray-50 px-2 overflow-x-auto">
          <div className="flex items-center space-x-1 min-w-max">
            {TABS.map((tab) => {
              const active = status === tab.id
              return (
                <Link
                  key={tab.id}
                  href={`/admin/orders${tab.id === 'all' ? '' : `?status=${tab.id}`}`}
                  className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                    active 
                      ? 'border-brand-green text-brand-green' 
                      : 'border-transparent text-text-secondary hover:text-text-primary hover:border-gray-300'
                  }`}
                >
                  {tab.label}
                </Link>
              )
            })}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px]">
            <thead className="bg-white border-b border-gray-100">
              <tr>
                <th className="text-left py-3 px-6 text-xs font-medium text-text-muted uppercase tracking-wider">Order No.</th>
                <th className="text-left py-3 px-6 text-xs font-medium text-text-muted uppercase tracking-wider">Customer</th>
                <th className="text-left py-3 px-6 text-xs font-medium text-text-muted uppercase tracking-wider">Items</th>
                <th className="text-left py-3 px-6 text-xs font-medium text-text-muted uppercase tracking-wider">Total</th>
                <th className="text-left py-3 px-6 text-xs font-medium text-text-muted uppercase tracking-wider">Status</th>
                <th className="text-right py-3 px-6 text-xs font-medium text-text-muted uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {!orders || orders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-text-secondary">
                    No orders found.
                  </td>
                </tr>
              ) : (
                orders.map((order: any) => (
                  <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                    <td className="py-4 px-6">
                      <Link href={`/admin/orders/${order.id}`} className="font-semibold text-brand-green hover:underline">
                        {order.order_number}
                      </Link>
                      <div className="text-xs text-text-muted mt-1">
                        {new Date(order.created_at).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="font-medium text-text-primary">{order.full_name}</div>
                      <div className="text-xs text-text-secondary">{order.phone}</div>
                      <div className="text-xs text-text-muted">{order.city}, {order.province}</div>
                    </td>
                    <td className="py-4 px-6 text-sm text-text-secondary">
                      <div className="flex flex-col gap-0.5 max-w-[250px]">
                        {order.order_items?.map((item: any, i: number) => (
                          <div key={i} className="truncate" title={`${item.quantity}x ${item.product_name}`}>
                            {item.quantity}x {item.product_name}
                          </div>
                        ))}
                      </div>
                      <div className="text-xs text-text-muted mt-1.5 font-medium">
                        Total Items: {order.order_items?.reduce((acc: number, item: any) => acc + item.quantity, 0)}
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="font-medium text-text-primary">Rs. {order.total.toLocaleString()}</div>
                      <div className="mt-1">
                        {order.payment_status === 'collected' ? (
                          <span className="px-1.5 py-0.5 bg-green-100 text-green-700 text-[10px] uppercase font-bold rounded">Collected</span>
                        ) : (
                          <span className="px-1.5 py-0.5 bg-yellow-100 text-yellow-700 text-[10px] uppercase font-bold rounded">Pending</span>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <OrderStatusSelect orderId={order.id} currentStatus={order.order_status} />
                    </td>
                    <td className="py-4 px-6 text-right">
                      <Link 
                        href={`/admin/orders/${order.id}`} 
                        className="inline-flex items-center gap-1.5 p-2 text-text-secondary hover:text-brand-green bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow transition-all text-sm font-medium"
                      >
                        <Eye className="w-4 h-4" />
                        <span className="hidden md:inline">Details</span>
                      </Link>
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
