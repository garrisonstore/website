'use client'

import { useState, useRef, useCallback } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCartStore } from '@/lib/store/cart'
import { formatPrice, getDiscountPercent, getEstimatedDelivery, isOnSale } from '@/lib/utils'
import ProductCard from '@/components/products/ProductCard'
import { ShoppingCart, Zap, Star, Shield, Package, RotateCcw, Minus, Plus, ChevronRight } from 'lucide-react'
import { VariationSelector } from '@/components/products/VariationSelector'

export default function ProductPageClient({
  product,
  category,
  variationGroups,
  children
}: {
  product: any
  category: any
  variationGroups: any
  children?: React.ReactNode
}) {
  const router = useRouter()
  const [selectedImage, setSelectedImage] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [selectedVariation, setSelectedVariation] = useState<any>(null)
  const selectedVariationRef = useRef<any>(null)
  const { addItem, openCart } = useCartStore()
  const onSale = isOnSale(product)
  const discount = onSale && product.original_price
    ? getDiscountPercent(product.price, product.original_price)
    : 0

  const finalPrice = selectedVariation
    ? product.price + selectedVariation.price_adjustment
    : product.price

  const hasVariations = Object.keys(variationGroups || {}).length > 0
  
  let displayStock = product.stock_quantity
  if (selectedVariation) {
    displayStock = selectedVariation.stock_quantity
  } else if (hasVariations) {
    const totalVariationStock = Object.values(variationGroups).reduce(
      (sum: number, group: any) => sum + group.reduce((s: number, v: any) => s + v.stock_quantity, 0), 
      0
    )
    displayStock = totalVariationStock
  }

  const isAddToCartDisabled = displayStock <= 0 || (hasVariations && !selectedVariation)

  const handleVariationChange = useCallback((variation: any) => {
    selectedVariationRef.current = variation
    setSelectedVariation(variation)
  }, [])

  const handleAddToCart = () => {
    const currentVariation = selectedVariationRef.current
    const cartItem = {
      ...product,
      id: product.id,
      name: currentVariation
        ? `${product.name} — ${currentVariation.name}: ${currentVariation.value}`
        : product.name,
      price: currentVariation
        ? product.price + currentVariation.price_adjustment
        : product.price,
      image: product.images[0],
      slug: product.slug,
      variationId: currentVariation?.id || null,
      stock_quantity: displayStock,
    }
    addItem(cartItem, quantity)
    openCart()
  }

  const handleBuyNow = () => {
    const currentVariation = selectedVariationRef.current
    const cartItem = {
      ...product,
      id: product.id,
      name: currentVariation
        ? `${product.name} — ${currentVariation.name}: ${currentVariation.value}`
        : product.name,
      price: currentVariation
        ? product.price + currentVariation.price_adjustment
        : product.price,
      image: product.images[0],
      slug: product.slug,
      variationId: currentVariation?.id || null,
      stock_quantity: displayStock,
    }
    addItem(cartItem, quantity)
    router.push('/checkout')
  }

  return (
    <div id={`product-page-${product.slug}`}>
      <div className="container-custom py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1 text-sm text-text-muted mb-8" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-brand-green transition-colors">Home</Link>
          <ChevronRight className="w-3 h-3" />
          {category && (
            <>
              <Link href={`/shop/${category.slug}`} className="hover:text-brand-green transition-colors">
                {category.name}
              </Link>
              <ChevronRight className="w-3 h-3" />
            </>
          )}
          <span className="text-text-secondary truncate max-w-[200px]">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Images */}
          <div id="product-images">
            {/* Main Image */}
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-bg-secondary mb-4">
              {product.images[selectedImage] && (
                product.images[selectedImage].match(/\.(mp4|webm|ogg|mov)$/i) ? (
                  <video
                    src={product.images[selectedImage]}
                    className="object-contain w-full h-full absolute inset-0"
                    controls
                    autoPlay
                    muted
                    loop
                    playsInline
                  />
                ) : (
                  <Image
                    src={product.images[selectedImage]}
                    alt={product.name}
                    fill
                    className="object-contain"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    priority
                  />
                )
              )}
              {onSale && (
                <div className="absolute top-4 left-4">
                  <span className="badge-sale text-base px-3 py-1">-{discount}% OFF</span>
                </div>
              )}
            </div>

            {/* Thumbnails */}
            {product.images.length > 1 && (
              <div className="flex gap-3">
                {product.images.map((img: string, i: number) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImage(i)}
                    className={`relative w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${
                      selectedImage === i
                        ? 'border-brand-green shadow-md scale-105'
                        : 'border-gray-200 hover:border-brand-gold'
                    }`}
                    id={`product-thumbnail-${i}`}
                  >
                    {img.match(/\.(mp4|webm|ogg|mov)$/i) ? (
                      <video
                        src={img}
                        className="object-cover w-full h-full absolute inset-0 pointer-events-none"
                        muted playsInline
                      />
                    ) : (
                      <Image
                        src={img}
                        alt={`${product.name} view ${i + 1}`}
                        fill
                        className="object-cover"
                        sizes="80px"
                      />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div id="product-info">
            <h1 className="text-2xl md:text-3xl font-heading font-bold text-text-primary mb-3 leading-tight">
              {product.name}
            </h1>

            {/* Stars */}
            <div className="flex items-center gap-2 mb-5">
              {Array(5).fill(0).map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-brand-gold text-brand-gold" />
              ))}
              <span className="text-text-muted text-sm">(4.9 rating)</span>
            </div>

            {/* Price */}
            <div className="flex items-center gap-4 mb-6">
              <span className={`text-3xl font-bold ${onSale ? 'text-brand-orange' : 'text-text-primary'}`}>
                {formatPrice(finalPrice)}
              </span>
              {onSale && product.original_price && (
                <span className="text-xl text-text-muted line-through">
                  {formatPrice(product.original_price)}
                </span>
              )}
              {discount > 0 && (
                <span className="bg-red-100 text-red-600 text-sm font-semibold px-2 py-0.5 rounded-md">
                  Save {discount}%
                </span>
              )}
            </div>

            {/* Stock */}
            <div className="mb-6">
              {displayStock > 0 ? (
                <span className="inline-flex items-center gap-1.5 text-green-600 text-sm font-medium">
                  <span className="w-2 h-2 bg-green-500 rounded-full" />
                  In Stock {selectedVariation && `(${displayStock} available)`}
                </span>
              ) : (
                <span className="text-red-600 text-sm font-medium">Out of Stock</span>
              )}
            </div>

            {/* Description */}
            <p className="text-text-secondary leading-relaxed mb-8">
              {product.description}
            </p>

            <VariationSelector
              variationGroups={variationGroups}
              basePrice={product.price}
              onVariationChange={handleVariationChange}
            />

            {/* Quantity */}
            <div className="flex items-center gap-4 mb-6">
              <span className="text-sm font-medium text-text-secondary">Quantity</span>
              <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-4 py-3 hover:bg-bg-secondary transition-colors"
                  aria-label="Decrease quantity"
                  id="quantity-decrease"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-5 py-3 font-semibold text-base">{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(displayStock, quantity + 1))}
                  className="px-4 py-3 hover:bg-bg-secondary transition-colors"
                  aria-label="Increase quantity"
                  id="quantity-increase"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* CTAs */}
            <div className="flex gap-3 mb-8">
              <button
                onClick={handleAddToCart}
                disabled={isAddToCartDisabled}
                className="flex-1 btn-secondary flex items-center justify-center gap-2 py-4 disabled:opacity-50"
                id="add-to-cart-main"
              >
                <ShoppingCart className="w-5 h-5" />
                Add to Cart
              </button>
              <button
                onClick={handleBuyNow}
                disabled={isAddToCartDisabled}
                className="flex-1 btn-primary flex items-center justify-center gap-2 py-4 disabled:opacity-50"
                id="buy-now-btn"
              >
                <Zap className="w-5 h-5" />
                Buy Now
              </button>
            </div>

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-3 mb-8">
              {[
                { icon: <Shield className="w-4 h-4" />, label: 'COD Available' },
                { icon: <RotateCcw className="w-4 h-4" />, label: 'Free Replacement' },
                { icon: <Package className="w-4 h-4" />, label: 'Secure Packaging' },
              ].map((b) => (
                <div
                  key={b.label}
                  className="flex flex-col items-center gap-1.5 bg-bg-secondary rounded-xl p-3 text-center"
                >
                  <span className="text-brand-green">{b.icon}</span>
                  <span className="text-xs text-text-secondary">{b.label}</span>
                </div>
              ))}
            </div>

            {/* Details */}
            <div className="border-t border-gray-100 pt-6 space-y-2 text-sm text-text-secondary">
              {category && (
                <div className="flex gap-3">
                  <span className="font-medium text-text-primary w-24">Category</span>
                  <Link href={`/shop/${category.slug}`} className="text-brand-green hover:underline">
                    {category.name}
                  </Link>
                </div>
              )}
              {product.weight_grams && (
                <div className="flex gap-3">
                  <span className="font-medium text-text-primary w-24">Weight</span>
                  <span>{product.weight_grams}g</span>
                </div>
              )}
              {product.tags.length > 0 && (
                <div className="flex gap-3">
                  <span className="font-medium text-text-primary w-24">Tags</span>
                  <span>{product.tags.join(', ')}</span>
                </div>
              )}
              <div className="flex gap-3">
                <span className="font-medium text-text-primary w-24">Delivery</span>
                <span>Estimated by {getEstimatedDelivery()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {children}
      </div>
    </div>
  )
}
