'use client'

import { X, ShoppingBag, Plus, Minus, Trash2 } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useCartStore } from '@/lib/store/cart'
import { formatPrice, calculateDeliveryFee } from '@/lib/utils'
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '@/components/providers/AuthProvider'

export default function CartSidebar() {
  const { items, isOpen, closeCart, removeItem, updateQuantity, total } = useCartStore()
  const { user, isLoading } = useAuth()
  const subtotal = total()
  const deliveryFee = calculateDeliveryFee(subtotal)

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [isOpen])

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="cart-overlay cursor-pointer"
            onClick={closeCart}
            id="cart-overlay"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="cart-drawer"
            id="cart-drawer"
          >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-brand-green" />
            <h2 className="font-heading font-bold text-lg text-text-primary">
              Your Cart
            </h2>
            {items.length > 0 && (
              <span className="bg-brand-orange text-white text-xs font-bold px-2 py-0.5 rounded-full">
                {items.length}
              </span>
            )}
          </div>
          <button
            onClick={closeCart}
            className="p-2 hover:bg-bg-secondary rounded-full transition-colors"
            id="cart-close-btn"
            aria-label="Close cart"
          >
            <X className="w-5 h-5 text-text-secondary" />
          </button>
        </div>

        {/* Items */}
        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-6">
            <ShoppingBag className="w-16 h-16 text-gray-200 mb-4" />
            <h3 className="font-heading font-semibold text-lg text-text-primary mb-2">
              Your cart is empty
            </h3>
            <p className="text-text-muted text-sm mb-6">
              Discover our beautiful collection of home décor
            </p>
            <Link
              href="/shop"
              onClick={closeCart}
              className="btn-primary"
              id="cart-shop-btn"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              {items.map((item, index) => (
                <motion.div
                  key={item.cartItemId}
                  initial={{ x: 20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.1 + index * 0.06 }}
                  className="flex gap-4"
                  id={`cart-item-${item.cartItemId}`}
                >
                  {/* Image */}
                  <div className="relative w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden bg-bg-secondary">
                    {item.product.images?.[0] && (
                      item.product.images[0].match(/\.(mp4|webm|ogg|mov)$/i) ? (
                        <video
                          src={item.product.images[0]}
                          className="object-cover w-full h-full absolute inset-0"
                          muted playsInline loop autoPlay
                        />
                      ) : (
                        <Image
                          src={item.product.images[0]}
                          alt={item.product.name}
                          fill
                          className="object-cover"
                          sizes="80px"
                        />
                      )
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-medium text-text-primary truncate">
                      {item.product.name}
                    </h4>
                    <p className="text-brand-orange font-semibold text-sm mt-0.5">
                      {formatPrice(item.product.price)}
                    </p>

                    {/* Qty Controls */}
                    <div className="flex items-center gap-3 mt-2">
                      <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                        <button
                          onClick={(e) => {
                            e.preventDefault()
                            e.stopPropagation()
                            updateQuantity(item.cartItemId, item.quantity - 1)
                          }}
                          className="p-1.5 hover:bg-bg-secondary transition-colors"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-3 text-sm font-medium">{item.quantity}</span>
                        <button
                          onClick={(e) => {
                            e.preventDefault()
                            e.stopPropagation()
                            updateQuantity(item.cartItemId, item.quantity + 1)
                          }}
                          className="p-1.5 hover:bg-bg-secondary transition-colors"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <button
                        onClick={(e) => {
                          e.preventDefault()
                          e.stopPropagation()
                          removeItem(item.cartItemId)
                        }}
                        className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Line total */}
                  <div className="text-sm font-semibold text-text-primary whitespace-nowrap">
                    {formatPrice(item.product.price * item.quantity)}
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Summary */}
            <div className="border-t border-gray-100 px-6 py-5 space-y-3 bg-bg-secondary">
              <div className="flex justify-between text-sm text-text-secondary">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm text-text-secondary">
                <span>Delivery</span>
                <span>{formatPrice(deliveryFee)}</span>
              </div>
              <div className="flex justify-between font-bold text-base text-text-primary border-t border-gray-200 pt-3">
                <span>Total</span>
                <span className="text-brand-orange">{formatPrice(subtotal + deliveryFee)}</span>
              </div>

             {isLoading ? (
  <div className="flex justify-center py-4">
    <div className="animate-spin rounded-full h-5 w-5 border-2 border-brand-green border-t-transparent" />
  </div>
) : (
  <Link
    href="/checkout"
    onClick={closeCart}
    className="btn-primary w-full text-center block mt-2"
    id="cart-checkout-btn"
  >
    Proceed to Checkout
  </Link>
)}
              <button
                onClick={closeCart}
                className="w-full text-center text-sm text-text-secondary hover:text-brand-green transition-colors py-1"
                id="cart-continue-btn"
              >
                ← Continue Shopping
              </button>
            </div>
          </>
        )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
