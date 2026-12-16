import Link from 'next/link'
import { CheckCircle, MessageCircle, Package } from 'lucide-react'

interface Props {
  searchParams: Promise<{ order?: string }>
}

export default async function OrderConfirmationPage({ searchParams }: Props) {
  const { order } = await searchParams
  const orderNumber = order || 'ORD-00000000-0001'

  return (
    <div className="container-custom py-16 text-center" id="order-confirmation-page">
      <div className="max-w-lg mx-auto">
        {/* Success Icon */}
        <div className="inline-flex items-center justify-center w-24 h-24 bg-green-100 rounded-full mb-6 animate-fade-in-up">
          <CheckCircle className="w-12 h-12 text-green-500" />
        </div>

        <h1 className="text-3xl md:text-4xl font-heading font-bold text-text-primary mb-3">
          Order Placed Successfully! 🎉
        </h1>
        <p className="text-text-secondary mb-6">
          Thank you for your order. Our team will call you shortly to confirm delivery.
        </p>

        {/* Order Number */}
        <div className="bg-brand-green/5 border border-brand-green/20 rounded-2xl p-5 mb-8">
          <p className="text-sm text-text-muted mb-1">Your Order Number</p>
          <p className="text-2xl font-heading font-bold text-brand-green tracking-wider">
            {orderNumber}
          </p>
        </div>

        {/* Info Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10 text-left">
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <Package className="w-5 h-5 text-brand-orange mb-2" />
            <h3 className="font-semibold text-text-primary mb-1">Delivery</h3>
            <p className="text-sm text-text-muted">
              Estimated 3–5 business days. Cash on Delivery at your door.
            </p>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <MessageCircle className="w-5 h-5 text-green-500 mb-2" />
            <h3 className="font-semibold text-text-primary mb-1">Order Confirmation</h3>
            <p className="text-sm text-text-muted">
              Our team will call you within 24 hours to confirm your order details.
            </p>
          </div>
        </div>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/shop" className="btn-primary" id="confirmation-continue-btn">
            Continue Shopping
          </Link>
          <a
            href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP || '923365592277'}?text=Hi! I placed an order ${orderNumber} and want to track it`}
            target="_blank"
            rel="noopener noreferrer"
            id="confirmation-whatsapp-btn"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-md transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            Track on WhatsApp
          </a>
        </div>
      </div>
    </div>
  )
}
