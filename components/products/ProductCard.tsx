'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ShoppingCart, Heart, MessageCircle } from 'lucide-react'
import { useCartStore } from '@/lib/store/cart'
import { useWishlist } from '@/components/providers/WishlistProvider'
import { formatPrice, getDiscountPercent, isOnSale } from '@/lib/utils'
import type { Product } from '@/types'
import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

interface Props {
  product: Product
}

function getOptimizedVideoUrl(url: string) {
  if (!url.includes('res.cloudinary.com') || !url.includes('/video/upload/')) return url
  return url.replace('/video/upload/', '/video/upload/f_auto,q_auto:eco,w_720/')
}

function getVideoPosterUrl(url: string) {
  if (!url.includes('res.cloudinary.com') || !url.includes('/video/upload/')) return undefined
  return url
    .replace('/video/upload/', '/video/upload/so_0,f_auto,q_auto,w_480/')
    .replace(/\.(mp4|mov|webm|ogg)$/i, '.jpg')
}

export default function ProductCard({ product }: Props) {
  const { addItem: addCartItem, openCart } = useCartStore()
  const { isWishlisted, toggleWishlist } = useWishlist()
  const [toggling, setToggling] = useState(false)
  const router = useRouter()

  const onSale = isOnSale(product)
  const discount =
    onSale && product.original_price
      ? getDiscountPercent(product.price, product.original_price)
      : 0

  const wishlisted = isWishlisted(product.id)

  const hasVariations = product.product_variations && product.product_variations.length > 0

  let displayStock = product.stock_quantity
  if (hasVariations) {
    const totalVariationStock = product.product_variations!.reduce((sum, v) => sum + v.stock_quantity, 0)
    displayStock = totalVariationStock
  }

  const handleAddToCart = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    if (hasVariations) {
      router.push(`/products/${product.slug}`)
      return
    }

    addCartItem(product, 1)
    openCart()
  }, [product, addCartItem, openCart, hasVariations, router])

  const whatsappNumber = (process.env.NEXT_PUBLIC_WHATSAPP || '').replace(/[^0-9]/g, '')
  const whatsappUrl = whatsappNumber
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(`Hi, I'm interested in ${product.name} (${formatPrice(product.price)})`)}`
    : '/contact'

  const handleToggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (toggling) return
    try {
      await toggleWishlist(product.id)
    } finally {
      setToggling(false)
    }
  }

  return (
    <div 
      className="product-card group relative flex flex-col h-full bg-white" 
      id={`product-card-${product.id}`}
    >
      {/* Image Container */}
      <div className="relative aspect-square overflow-hidden bg-bg-secondary shrink-0">
        {/* Image Link */}
        <Link href={`/products/${product.slug}`} className="block absolute inset-0 z-0">
          {product.images[0] && (
            <>
              {product.images[0].match(/\.(mp4|webm|ogg|mov)$/i) ? (
                <video
                  src={getOptimizedVideoUrl(product.images[0])}
                  poster={getVideoPosterUrl(product.images[0])}
                  className="product-image-primary object-cover w-full h-full absolute inset-0"
                  muted playsInline loop preload="none"
                />
              ) : (
                <Image
                  src={product.images[0]}
                  alt={product.name}
                  fill
                  className="product-image-primary object-cover"
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  loading="lazy"
                />
              )}
              
              {product.images[1] && (
                product.images[1].match(/\.(mp4|webm|ogg|mov)$/i) ? (
                  <video
                    src={product.images[1]}
                    className="object-contain w-full h-full absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 z-10"
                    muted playsInline loop autoPlay
                  />
                ) : (
                  <Image
                    src={product.images[1]}
                    alt={`${product.name} — view 2`}
                    fill
                    className="object-contain opacity-0 group-hover:opacity-100 transition-opacity duration-700 z-10"
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    loading="lazy"
                  />
                )
              )}
            </>
          )}

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
            {onSale && <span className="badge-sale">-{discount}%</span>}
            {product.is_new_arrival && !onSale && <span className="badge-new">New</span>}
            {product.is_combo && <span className="badge-combo">Bundle</span>}
          </div>

          {/* Out of Stock Overlay */}
          {displayStock <= 0 && (
            <div className="absolute inset-0 bg-white/60 flex items-center justify-center z-10">
              <span className="bg-gray-800 text-white text-xs font-semibold px-3 py-1 rounded-full">
                Out of Stock
              </span>
            </div>
          )}
        </Link>

        {/* Wishlist Heart */}
        <button
          onClick={handleToggleWishlist}
          disabled={toggling}
          className={`absolute top-3 right-3 p-2 bg-white/80 backdrop-blur-sm rounded-full shadow-sm hover:bg-white transition-all duration-200 z-20 group/heart ${
            toggling ? 'opacity-60 cursor-wait' : ''
          }`}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          id={`wishlist-btn-${product.id}`}
        >
          <Heart
            className={`w-4 h-4 transition-all duration-200 ${
              wishlisted
                ? 'fill-brand-orange text-brand-orange scale-110'
                : 'text-text-secondary group-hover/heart:text-brand-orange'
            }`}
          />
        </button>

        {/* Quick Add on hover */}
        <div className="absolute inset-x-0 bottom-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300 z-20 pointer-events-none">
          <button
            onClick={handleAddToCart}
            disabled={displayStock <= 0}
            className="w-full btn-primary text-sm py-2.5 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed pointer-events-auto"
            id={`add-to-cart-${product.id}`}
          >
            <ShoppingCart className="w-4 h-4" />
            {hasVariations ? 'Select Options' : 'Add to Cart'}
          </button>
        </div>
      </div>

      {/* Info Link */}
      <Link href={`/products/${product.slug}`} className="flex flex-col flex-1 px-3 pt-3 pb-2">
        <h3 className="text-sm font-medium text-text-primary leading-snug mb-1 group-hover:text-brand-green transition-colors line-clamp-2">
          {product.name}
        </h3>

        <div className="mt-auto flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className={`font-bold text-base ${onSale ? 'price-sale' : 'text-text-primary'}`}>
              {formatPrice(product.price)}
            </span>
            {onSale && product.original_price && (
              <span className="price-original">{formatPrice(product.original_price)}</span>
            )}
          </div>

          {displayStock > 0 && displayStock <= 5 && (
            <p className="text-xs text-brand-orange font-medium">
              Only {displayStock} left!
            </p>
          )}
        </div>
      </Link>

      {/* Action Button: WhatsApp */}
      <div className="px-3 pb-3 pt-1">
        <a
          href={whatsappUrl}
          target={whatsappNumber ? '_blank' : undefined}
          rel={whatsappNumber ? 'noopener noreferrer' : undefined}
          onClick={(e) => e.stopPropagation()}
          className="w-full flex items-center justify-center gap-1.5 text-xs py-2.5 px-3 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white transition-colors font-semibold"
          id={`whatsapp-btn-${product.id}`}
          title="Contact on WhatsApp"
        >
          <MessageCircle className="w-4 h-4" />
          <span>WhatsApp</span>
        </a>
      </div>
    </div>
  )
}