import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { Package, ShoppingBag, ChevronDown } from 'lucide-react'
import BackButton from '@/components/layout/BackButton'
import type { Metadata } from 'next'
import type { Order } from '@/types'

export const metadata: Metadata = { title: 'My Orders — Garrison Store' }

/* ─── Status badge config ──────────────────────────────────── */
const ORDER_STATUS_STYLES: Record<string, { bg: string; text: string; dot: string }> = {
  pending:    { bg: 'bg-yellow-50',  text: 'text-yellow-700',  dot: 'bg-yellow-400' },
  confirmed:  { bg: 'bg-blue-50',    text: 'text-blue-700',    dot: 'bg-blue-500' },
  processing: { bg: 'bg-purple-50',  text: 'text-purple-700',  dot: 'bg-purple-500' },
  shipped:    { bg: 'bg-indigo-50',  text: 'text-indigo-700',  dot: 'bg-indigo-500' },
  delivered:  { bg: 'bg-green-50',   text: 'text-green-700',   dot: 'bg-green-500' },
  cancelled:  { bg: 'bg-red-50',     text: 'text-red-700',     dot: 'bg-red-500' },
}

const PAYMENT_STATUS_STYLES: Record<string, { bg: string; text: string }> = {
  pending:   { bg: 'bg-yellow-50', text: 'text-yellow-700' },
  collected: { bg: 'bg-green-50',  text: 'text-green-700' },
  failed:    { bg: 'bg-red-50',    text: 'text-red-700' },
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-PK', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function formatPrice(n: number) {
  return `Rs. ${Number(n).toLocaleString('en-PK')}`
}

export default async function OrdersPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login?returnTo=/orders')

  const { data: orders, error } = await supabase
    .from('orders')
    .select(
      `
      id,
      order_number,
      total,
      subtotal,
      delivery_fee,
      order_status,
      payment_status,
      created_at,
      province,
      city,
      full_address,
      order_items (
        id,
        product_name,
        product_image,
        quantity,
        unit_price,
        total_price
      )
    `
    )
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (error) console.error('Orders fetch error:', error)

  const orderList = (orders ?? []) as unknown as Order[]

  return (
    <div className="container-custom py-10" id="orders-page">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <BackButton ariaLabel="Go back to previous page" />
        <div className="w-10 h-10 bg-brand-green/10 rounded-xl flex items-center justify-center">
          <Package className="w-5 h-5 text-brand-green" />
        </div>
        <div>
          <h1 className="text-2xl md:text-3xl font-heading font-bold text-text-primary">
            My Orders
          </h1>
          <p className="text-sm text-text-muted mt-0.5">
            {orderList.length} {orderList.length === 1 ? 'order' : 'orders'} placed
          </p>
        </div>
      </div>

      {orderList.length === 0 ? (
        /* ── Empty state ──────────────────────────────────────────── */
        <div className="flex flex-col items-center justify-center py-24 px-4 text-center">
          <div className="w-24 h-24 rounded-full bg-brand-green/10 flex items-center justify-center mb-6">
            <ShoppingBag className="w-12 h-12 text-brand-green/40" strokeWidth={1.5} />
          </div>
          <h2 className="text-2xl font-heading font-bold text-text-primary mb-3">
            No orders yet
          </h2>
          <p className="text-text-secondary max-w-sm mb-8 leading-relaxed">
            You haven&apos;t placed any orders yet. Browse our collection and find something you
            love!
          </p>
          <Link href="/shop" className="btn-primary flex items-center gap-2" id="shop-now-btn">
            <ShoppingBag className="w-4 h-4" />
            Shop Now
          </Link>
        </div>
      ) : (
        /* ── Orders list ──────────────────────────────────────────── */
        <div className="space-y-6">
          {orderList.map((order) => {
            const orderStatus = order.order_status ?? 'pending'
            const paymentStatus = order.payment_status ?? 'pending'
            const statusStyle = ORDER_STATUS_STYLES[orderStatus] ?? ORDER_STATUS_STYLES.pending
            const paymentStyle = PAYMENT_STATUS_STYLES[paymentStatus] ?? PAYMENT_STATUS_STYLES.pending
            const items = order.order_items ?? []

            return (
              <details
                key={order.id}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden group/order"
                id={`order-${order.id}`}
              >
                {/* ── Summary row (always visible) ── */}
                <summary className="flex items-center justify-between gap-4 px-6 py-5 cursor-pointer select-none list-none">
                  <div className="flex items-center gap-4 min-w-0">
                    {/* Order icon */}
                    <div className="w-10 h-10 rounded-xl bg-bg-secondary flex items-center justify-center shrink-0">
                      <Package className="w-5 h-5 text-brand-green" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-text-primary text-sm md:text-base truncate">
                        {order.order_number}
                      </p>
                      <p className="text-xs text-text-muted mt-0.5">{formatDate(order.created_at)}</p>
                      <p className="text-xs text-text-muted mt-0.5 truncate">
                        {items.length} {items.length === 1 ? 'item' : 'items'}
                        {items[0] ? ` — ${items[0].product_name}${items.length > 1 ? ` +${items.length - 1} more` : ''}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    {/* Totals */}
                    <div className="text-right hidden sm:block">
                      <p className="font-bold text-brand-orange">{formatPrice(order.total)}</p>
                    </div>

                    {/* Order status badge */}
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full whitespace-nowrap ${statusStyle.bg} ${statusStyle.text}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`} />
                      {orderStatus.charAt(0).toUpperCase() + orderStatus.slice(1)}
                    </span>

                    {/* Expand chevron */}
                    <ChevronDown className="w-4 h-4 text-text-muted transition-transform duration-200 group-open/order:rotate-180" />
                  </div>
                </summary>

                {/* ── Expanded detail ── */}
                <div className="border-t border-gray-100 px-6 py-5 space-y-5">
                  {/* Items */}
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-widest text-text-muted mb-3">
                      Items Ordered
                    </h3>
                    <div className="space-y-3">
                      {items.map((item: any) => (
                        <div key={item.id} className="flex items-center gap-3">
                          <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-bg-secondary shrink-0 border border-gray-100">
                            {item.product_image ? (
                              <Image
                                src={item.product_image}
                                alt={item.product_name}
                                fill
                                className="object-cover"
                                sizes="56px"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <Package className="w-6 h-6 text-text-muted/30" />
                              </div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-text-primary truncate">
                              {item.product_name}
                            </p>
                            <p className="text-xs text-text-muted mt-0.5">
                              {formatPrice(item.unit_price)} × {item.quantity}
                            </p>
                          </div>
                          <p className="text-sm font-bold text-brand-orange shrink-0">
                            {formatPrice(item.total_price)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Price breakdown */}
                  <div className="bg-bg-secondary rounded-xl p-4 space-y-2 text-sm">
                    <div className="flex justify-between text-text-secondary">
                      <span>Subtotal</span>
                      <span>{formatPrice(order.subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-text-secondary">
                      <span>Delivery Fee</span>
                      <span>{order.delivery_fee === 0 ? 'FREE' : formatPrice(order.delivery_fee)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-text-primary border-t border-gray-200 pt-2 mt-2">
                      <span>Total</span>
                      <span className="text-brand-orange">{formatPrice(order.total)}</span>
                    </div>
                  </div>

                  {/* Status row */}
                  <div className="flex flex-wrap gap-3 items-center">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-text-muted font-medium">Order Status:</span>
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${statusStyle.bg} ${statusStyle.text}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`} />
                        {orderStatus.charAt(0).toUpperCase() + orderStatus.slice(1)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-text-muted font-medium">Payment:</span>
                      <span
                        className={`text-xs font-semibold px-2.5 py-1 rounded-full ${paymentStyle.bg} ${paymentStyle.text}`}
                      >
                        {paymentStatus.charAt(0).toUpperCase() + paymentStatus.slice(1)}
                      </span>
                    </div>
                    {(order.city || order.province) && (
                      <div className="text-xs text-text-muted ml-auto">
                        📍 {[order.city, order.province].filter(Boolean).join(', ')}
                      </div>
                    )}
                  </div>
                </div>
              </details>
            )
          })}
        </div>
      )}
    </div>
  )
}
