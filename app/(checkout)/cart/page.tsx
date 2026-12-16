'use client'

import { useCartStore } from '@/lib/store/cart'
import Image from 'next/image'
import Link from 'next/link'
import { formatPrice, calculateDeliveryFee } from '@/lib/utils'
import { ShoppingBag, Trash2, Minus, Plus, ArrowRight } from 'lucide-react'

export default function CartPage() {
  const { items, removeItem, updateQuantity, total } = useCartStore()
  const subtotal = total()
  const deliveryFee = calculateDeliveryFee(subtotal)

  return (
    <div className="container-custom py-10" id="cart-page">
      <h1 className="text-3xl font-heading font-bold text-text-primary mb-8">
        Shopping Cart
      </h1>

      {items.length === 0 ? (
        <div className="bg-white rounded-2xl p-16 text-center shadow-sm">
          <ShoppingBag className="w-20 h-20 text-gray-200 mx-auto mb-6" />
          <h2 className="font-heading text-xl font-semibold text-text-primary mb-3">
            Your cart is empty
          </h2>
          <p className="text-text-muted mb-8">
            Discover our beautiful collection of home décor
          </p>
          <Link href="/shop" className="btn-primary" id="cart-page-shop-btn">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              <div
                key={item.product.id}
                className="bg-white rounded-2xl p-5 shadow-sm flex gap-5 items-start"
                id={`cart-page-item-${item.product.id}`}
              >
                <div className="relative w-24 h-24 rounded-xl overflow-hidden bg-bg-secondary shrink-0">
                  {item.product.images[0] && (
                    <Image
                      src={item.product.images[0]}
                      alt={item.product.name}
                      fill
                      className="object-cover"
                      sizes="96px"
                    />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/products/${item.product.slug}`}
                    className="font-medium text-text-primary hover:text-brand-green transition-colors"
                  >
                    {item.product.name}
                  </Link>
                  <p className="text-brand-orange font-bold mt-1">
                    {formatPrice(item.product.price)}
                  </p>
                  <div className="flex items-center gap-4 mt-3">
                    <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                      <button
                        onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                        className="px-3 py-2 hover:bg-bg-secondary transition-colors"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-4 text-sm font-semibold">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                        className="px-3 py-2 hover:bg-bg-secondary transition-colors"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <button
                      onClick={() => removeItem(item.product.id)}
                      className="text-red-400 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="font-bold text-text-primary whitespace-nowrap">
                  {formatPrice(item.product.price * item.quantity)}
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div>
            <div className="bg-white rounded-2xl p-6 shadow-sm sticky top-28">
              <h2 className="font-heading font-semibold text-lg mb-5">Order Summary</h2>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-text-secondary">
                  <span>Subtotal ({items.length} items)</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-text-secondary">
                  <span>Delivery Fee</span>
                  <span className={deliveryFee === 0 ? 'text-green-600 font-semibold' : ''}>
                    {deliveryFee === 0 ? 'FREE 🎉' : formatPrice(deliveryFee)}
                  </span>
                </div>
                <div className="border-t border-gray-100 pt-3 flex justify-between font-bold text-base">
                  <span>Total</span>
                  <span className="text-brand-orange">{formatPrice(subtotal + deliveryFee)}</span>
                </div>
              </div>
              <Link
                href="/checkout"
                className="btn-primary w-full text-center flex items-center justify-center gap-2 mt-6"
                id="cart-page-checkout-btn"
              >
                Proceed to Checkout
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/shop" className="block text-center text-sm text-text-muted hover:text-brand-green mt-3 transition-colors">
                ← Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
