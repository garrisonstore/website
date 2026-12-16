import { createClient, createAdminClient } from '@/lib/supabase/server'
import { isAdminEmail } from '@/lib/auth-admin'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, MessageCircle, MapPin, CreditCard, Clock, User } from 'lucide-react'
import { OrderStatusSelect } from '../../OrderStatusSelect'
import Image from 'next/image'

export default async function OrderDetailsPage({ params }: { params: { id: string } }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user || !isAdminEmail(user.email)) {
    redirect('/')
  }

  const adminSupabase = createAdminClient()

  const { data: order } = await adminSupabase
    .from('orders')
    .select(`
      *,
      order_items (*)
    `)
    .eq('id', params.id)
    .single()

  if (!order) {
    notFound()
  }

  const whatsappLink = `https://wa.me/92${order.phone.replace(/^0/, '')}?text=Hi ${order.full_name}, regarding your GarrisonStore order ${order.order_number}`

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/admin/orders" className="p-2 text-text-secondary hover:text-brand-green bg-white rounded-lg shadow-sm border border-gray-200 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-heading font-bold text-text-primary flex items-center gap-3">
              Order {order.order_number}
              <OrderStatusSelect orderId={order.id} currentStatus={order.order_status} />
            </h1>
            <p className="text-sm text-text-secondary mt-1">
              Placed on {new Date(order.created_at).toLocaleString()}
            </p>
          </div>
        </div>
        
        <a 
          href={whatsappLink}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#128C7E] text-white px-4 py-2 rounded-lg font-medium transition-colors shrink-0 shadow-sm"
        >
          <MessageCircle className="w-5 h-5" />
          WhatsApp Customer
        </a>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Order Items */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100">
              <h2 className="font-semibold text-lg text-text-primary">Order Items</h2>
            </div>
            <div className="divide-y divide-gray-100">
              {order.order_items?.map((item: any) => (
                <div key={item.id} className="p-6 flex gap-4">
                  <div className="w-20 h-20 shrink-0 bg-gray-50 rounded-xl overflow-hidden border border-gray-100 flex items-center justify-center">
                    {item.product_image ? (
                      <div className="relative w-full h-full">
                        <Image src={item.product_image} alt={item.product_name} fill sizes="80px" className="object-cover" />
                      </div>
                    ) : (
                      <span className="text-xs text-gray-400">No Image</span>
                    )}
                  </div>
                  <div className="flex-1 flex flex-col justify-center">
                    <Link href={`/products/${item.product_id}`} className="font-semibold text-text-primary hover:text-brand-green transition-colors">
                      {item.product_name}
                    </Link>
                    <div className="text-sm text-text-secondary mt-1">
                      Rs. {item.unit_price.toLocaleString()} × {item.quantity}
                    </div>
                  </div>
                  <div className="font-semibold text-text-primary flex items-center">
                    Rs. {item.total_price.toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
            <div className="p-6 bg-gray-50 border-t border-gray-100 space-y-3">
              <div className="flex justify-between text-sm text-text-secondary">
                <span>Subtotal</span>
                <span>Rs. {order.subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm text-text-secondary">
                <span>Delivery Fee</span>
                <span>Rs. {order.delivery_fee.toLocaleString()}</span>
              </div>
              <div className="flex justify-between font-bold text-lg text-text-primary pt-3 border-t border-gray-200">
                <span>Total</span>
                <span>Rs. {order.total.toLocaleString()}</span>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col flex-1">
            <h2 className="font-semibold text-lg text-text-primary border-b border-gray-100 pb-2 mb-4">Customer Notes</h2>
            <p className="text-text-secondary text-sm whitespace-pre-wrap flex-1">
              {order.notes || 'No notes provided.'}
            </p>
          </div>
        </div>

        {/* Right Column - Customer Info */}
        <div className="flex flex-col gap-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4">
            <h2 className="font-semibold text-lg text-text-primary border-b border-gray-100 pb-2 flex items-center gap-2">
              <User className="w-5 h-5 text-brand-green" />
              Customer
            </h2>
            <div className="space-y-3">
              <div>
                <p className="text-xs text-text-muted font-medium uppercase tracking-wider mb-1">Full Name</p>
                <p className="text-sm font-medium text-text-primary">{order.full_name}</p>
              </div>
              <div>
                <p className="text-xs text-text-muted font-medium uppercase tracking-wider mb-1">Phone Number</p>
                <p className="text-sm font-medium text-text-primary">{order.phone}</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4">
            <h2 className="font-semibold text-lg text-text-primary border-b border-gray-100 pb-2 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-brand-orange" />
              Delivery Address
            </h2>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-text-secondary leading-relaxed">
                  {order.building && <>{order.building},<br /></>}
                  {order.full_address && <>{order.full_address},<br /></>}
                  {order.area && <>{order.area},<br /></>}
                  {order.colony && <>{order.colony},<br /></>}
                  <span className="font-medium text-text-primary">{order.city}, {order.province}</span>
                </p>
              </div>
              {order.delivery_label && (
                <div>
                  <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs font-semibold uppercase rounded">
                    {order.delivery_label}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col flex-1">
            <h2 className="font-semibold text-lg text-text-primary border-b border-gray-100 pb-2 mb-4 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-blue-500" />
              Payment Details
            </h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <p className="text-xs text-text-muted font-medium uppercase tracking-wider">Method</p>
                <p className="text-sm font-medium text-text-primary uppercase">{order.payment_method}</p>
              </div>
              <div className="flex justify-between items-center">
                <p className="text-xs text-text-muted font-medium uppercase tracking-wider">Status</p>
                <p className={`text-sm font-bold uppercase ${order.payment_status === 'collected' ? 'text-green-600' : 'text-yellow-600'}`}>
                  {order.payment_status}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
