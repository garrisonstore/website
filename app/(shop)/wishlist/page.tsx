'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import ProductCard from '@/components/products/ProductCard'
import { Heart, ShoppingBag } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useWishlist } from '@/components/providers/WishlistProvider'
import type { Product } from '@/types'

export default function WishlistPage() {
  const { wishlistedIds, loading: wishlistLoading } = useWishlist()
  const [products, setProducts] = useState<Product[]>([])
  const [fetching, setFetching] = useState(false)

  // Stable string of IDs to prevent infinite re-renders from Set reference changes
  const wishlistIdsString = Array.from(wishlistedIds).sort().join(',')

  useEffect(() => {
    if (wishlistLoading) return;

    const fetchProducts = async () => {
      setFetching(true)
      try {
        const productIds = wishlistIdsString ? wishlistIdsString.split(',') : []

        if (productIds.length === 0) {
          setProducts([])
          return
        }

        const supabase = createClient()
        const { data, error } = await supabase
          .from('products')
          .select('id, name, slug, price, original_price, images, is_new_arrival, stock_quantity, is_active')
          .in('id', productIds)

        if (error) {
          console.error('Wishlist fetch error:', error)
        }

        setProducts(data ?? [])
      } catch (err) {
        console.error('Wishlist exception:', err)
        setProducts([])
      } finally {
        setFetching(false)
      }
    }

    fetchProducts()
  }, [wishlistIdsString, wishlistLoading]) // Depend on stable string instead of Set reference

  // Filter out products removed from wishlist instantly
  const visibleProducts = products.filter(p => wishlistedIds.has(p.id))

  if (wishlistLoading || fetching) {
    return (
      <main className="min-h-screen bg-bg-primary flex items-center justify-center">
        <p className="text-text-muted">Loading wishlist...</p>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-bg-primary">
      <section className="border-b border-brand-gold/15 bg-white">
        <div className="container-custom py-10 md:py-14">
          <div className="flex items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Heart className="w-5 h-5 text-brand-orange fill-brand-orange" />
                <span className="text-xs font-semibold uppercase tracking-widest text-brand-olive">
                  Saved Items
                </span>
              </div>
              <h1 className="text-3xl md:text-4xl font-heading font-bold text-text-primary">
                My Wishlist
                {visibleProducts.length > 0 && (
                  <span className="ml-3 text-lg font-normal text-text-muted">
                    ({visibleProducts.length} {visibleProducts.length === 1 ? 'item' : 'items'})
                  </span>
                )}
              </h1>
            </div>
            {visibleProducts.length > 0 && (
              <div className="flex items-center gap-3 shrink-0">
                <Link href="/shop" className="btn-secondary text-sm py-2 px-4">
                  Continue Shopping
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="container-custom py-10 md:py-16 min-h-[50vh]">
        {visibleProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center animate-fade-in">
            <div className="w-24 h-24 rounded-full bg-brand-orange/10 flex items-center justify-center mb-6">
              <Heart className="w-12 h-12 text-brand-orange/40" strokeWidth={1.5} />
            </div>
            <h2 className="text-2xl md:text-3xl font-heading font-bold text-text-primary mb-3">
              Your Wishlist is Empty
            </h2>
            <p className="text-text-secondary max-w-sm mb-8 leading-relaxed">
              Save your favourite pieces here and come back whenever you&apos;re ready to shop.
            </p>
            <Link href="/shop" className="btn-primary flex items-center gap-2 group">
              <ShoppingBag className="w-4 h-4" />
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {visibleProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </main>
  )
}