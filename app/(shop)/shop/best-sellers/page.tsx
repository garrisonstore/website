import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { Star, ShoppingCart, Heart, TrendingUp } from 'lucide-react'
import { createStaticClient } from '@/lib/supabase/server'

export const metadata: Metadata = {
  title: 'Best Sellers',
  description: 'Shop our most-loved home decor products. Top-rated pieces handpicked by thousands of happy customers.',
}

function formatPrice(n: number) {
  return `Rs. ${n.toLocaleString('en-PK')}`
}

function discount(price: number, original?: number) {
  if (!original || original <= price) return null
  return Math.round(((original - price) / original) * 100)
}

export default async function BestSellersPage() {
  // Fetch real data from Supabase
  const supabase = createStaticClient()
  const { data: products, error } = await supabase
    .from('products')
    .select('*, product_variations(id, stock_quantity)')
    .eq('is_active', true)
    .eq('is_best_seller', true)
    .order('created_at', { ascending: false })

  const productsList = products || []

  return (
    <main className="min-h-screen bg-bg-primary">

      {/* ── Hero ────────────────────────────────────────────── */}
      <section className="relative overflow-hidden border-b border-brand-gold/15 py-16 md:py-20">
        <div className="absolute inset-0 z-0">
          <Image
            src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1600&q=85"
            alt="Best Sellers Background"
            fill
            className="object-cover object-center opacity-60"
            sizes="100vw"
            priority
          />
          <div className="absolute inset-0 bg-white/70 backdrop-blur-[2px]" />
        </div>

        <div className="absolute top-0 right-0 w-96 h-96 bg-brand-orange/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none z-0" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-brand-green/10 rounded-full blur-3xl translate-y-1/3 -translate-x-1/4 pointer-events-none z-0" />

        <div className="container-custom relative z-10">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 mb-5">
              <TrendingUp className="w-5 h-5 text-brand-orange" />
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-olive">
                Customer Favourites
              </span>
            </div>
            <h1 className="text-4xl md:text-5xl font-heading font-bold text-text-primary mb-4 leading-tight">
              Our <span className="text-brand-green">Best Sellers</span>
            </h1>
            <p className="text-text-secondary text-lg leading-relaxed max-w-lg">
              These are the pieces our customers keep coming back for — top-rated, beautifully crafted, and loved by thousands of homes across Pakistan.
            </p>
          </div>

          <div className="flex flex-wrap gap-6 mt-10">
            {[
              { value: `${productsList.length}+`, label: 'Best Sellers' },
              { value: '4.8 / 5', label: 'Average Rating' },
              { value: '5,000+', label: 'Happy Customers' },
              { value: 'COD', label: 'Nationwide Delivery' },
            ].map(({ value, label }) => (
              <div key={label} className="flex flex-col">
                <span className="text-2xl font-heading font-bold text-brand-green">{value}</span>
                <span className="text-sm text-text-muted">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Grid ────────────────────────────────────────────── */}
      <section className="container-custom py-12">
        {productsList.length === 0 ? (
          <div className="text-center py-24 text-text-muted">
            <p className="text-lg mb-4">No best sellers found yet.</p>
            <Link href="/shop" className="btn-primary">Browse All Products</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {productsList.map((product, idx) => {
              const pct = discount(product.price, product.original_price)
              const rating = (4 + (parseInt(product.id, 10) % 10) / 10).toFixed(1)
              const reviews = 12 + (parseInt(product.id, 10) * 7) % 88

              return (
                <article
                  key={product.id}
                  className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl border border-brand-gold/15 transition-all duration-300 hover:-translate-y-1 flex flex-col animate-fade-in-up"
                  style={{ animationDelay: `${idx * 60}ms`, animationFillMode: 'both' }}
                >
                  <div className="relative overflow-hidden aspect-[4/3] bg-bg-secondary shrink-0">
                    {product.images?.[0] ? (
                      <Image
                        src={product.images[0]}
                        alt={product.name}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-bg-secondary">
                        <svg className="w-12 h-12 text-text-muted/30" fill="none" viewBox="0 0 24 24" stroke="currentColor"><rect x="3" y="3" width="18" height="18" rx="2" /><path d="m3 9 4-4 4 4 4-4 4 4"/><circle cx="8.5" cy="13.5" r="1.5"/></svg>
                      </div>
                    )}

                    <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                      <span className="badge-combo text-[10px] px-2 py-0.5 flex items-center gap-1">
                        <TrendingUp className="w-2.5 h-2.5" /> Best Seller
                      </span>
                      {pct && <span className="badge-sale text-[10px] px-2 py-0.5">-{pct}%</span>}
                      {product.is_new_arrival && <span className="badge-new text-[10px] px-2 py-0.5">New</span>}
                    </div>

                    <button
                      id={`best-seller-wish-${product.id}`}
                      aria-label={`Save ${product.name}`}
                      className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur-sm rounded-full text-text-muted hover:text-brand-orange transition-all duration-200 shadow-sm opacity-0 group-hover:opacity-100"
                    >
                      <Heart className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="p-4 flex flex-col flex-1">
                    <p className="text-[10px] font-semibold uppercase tracking-widest text-brand-olive mb-1">
                      {product.tags?.[0]?.replace(/-/g, ' ') ?? 'Decor'}
                    </p>

                    <Link href={`/products/${product.slug}`} className="hover:text-brand-green transition-colors">
                      <h2 className="font-heading font-semibold text-text-primary text-base leading-snug mb-2 line-clamp-2">
                        {product.name}
                      </h2>
                    </Link>

                    <div className="flex items-center gap-1.5 mb-3">
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-3 h-3 ${
                              s <= Math.round(Number(rating))
                                ? 'text-brand-gold fill-brand-gold'
                                : 'text-gray-200 fill-gray-200'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-xs text-text-muted">{rating} ({reviews})</span>
                    </div>

                    <div className="flex items-baseline gap-2 mt-auto mb-4">
                      <span className="text-lg font-bold text-brand-orange">
                        {formatPrice(product.price)}
                      </span>
                      {product.original_price && (
                        <span className="text-sm text-text-muted line-through">
                          {formatPrice(product.original_price)}
                        </span>
                      )}
                    </div>

                    <Link
                      href={`/products/${product.slug}`}
                      id={`best-seller-cta-${product.id}`}
                      className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-brand-orange text-white text-sm font-semibold hover:bg-brand-orange-dark hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
                    >
                      <ShoppingCart className="w-4 h-4" />
                      Shop Now
                    </Link>
                  </div>
                </article>
              )
            })}
          </div>
        )}

        <div className="mt-16 text-center">
          <p className="text-text-secondary mb-4">Looking for something else?</p>
          <Link href="/shop" className="btn-secondary inline-flex items-center gap-2">
            Browse All Products
          </Link>
        </div>
      </section>
    </main>
  )
}